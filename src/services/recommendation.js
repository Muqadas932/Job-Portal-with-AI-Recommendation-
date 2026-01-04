import FreelancerProfile from "../models/FreelancerProfile.js";
import Job from "../models/Job.js";
import SavedJob from "../models/SavedJob.js";
import Event from "../models/Event.js";
import { embedText, cosine } from "./embeddingService.js";
import { tokenize, jaccard } from "../utils/text.js";

/**
 * Hybrid scoring (MVP):
 * - skill overlap (strong weight)
 * - text similarity (Jaccard on tokens) for title+description
 * - recency boost
 * - behavior boost (saved/applied viewed)
 * - optional embedding cosine similarity if enabled and available
 *
 * Returns jobs with `matchScore` and `matchWhy`
 */
export async function getBestMatchesForFreelancer({ freelancerUserId, limit = 30 }) {
  const profile = await FreelancerProfile.findOne({ userId: freelancerUserId }).lean();
  if (!profile) {
    // if profile missing, show most recent jobs
    const recent = await Job.find({ status: "open" }).sort({ createdAt: -1 }).limit(limit).lean();
    return recent.map(j => ({ ...j, matchScore: 0.1, matchWhy: ["Most recent"] }));
  }

  // Preload saved jobs for "Saved" signal
  const saved = await SavedJob.find({ freelancerId: freelancerUserId }).select("jobId").lean();
  const savedSet = new Set(saved.map(s => s.jobId.toString()));

  // Behavior signals (last 30 days)
  const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const events = await Event.find({ userId: freelancerUserId, createdAt: { $gte: since } })
    .select("jobId eventType")
    .lean();
  const eventMap = new Map(); // jobId -> counts
  for (const e of events) {
    const k = e.jobId.toString();
    if (!eventMap.has(k)) eventMap.set(k, { view: 0, save: 0, apply: 0, hide: 0 });
    eventMap.get(k)[e.eventType]++;
  }

  // Candidate jobs (open jobs, last 90 days)
  const sinceJobs = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000);
  const jobs = await Job.find({ status: "open", createdAt: { $gte: sinceJobs } }).lean();

  const profSkills = (profile.skills || []).map(s => String(s).toLowerCase().trim()).filter(Boolean);
  const profText = `${profile.title || ""} ${profile.bio || ""} ${(profile.skills || []).join(" ")}`;
  const profTokens = tokenize(profText);

  // Ensure profile embedding exists if embeddings are enabled
  let profEmb = profile.embedding || [];
  if (!profEmb.length) {
    const emb = await embedText(profText);
    if (emb.length) {
      // Store for next time (non-blocking is ok; but we do it awaited for clarity)
      await FreelancerProfile.updateOne({ userId: freelancerUserId }, { $set: { embedding: emb } });
      profEmb = emb;
    }
  }

  const scored = [];

  for (const job of jobs) {
    const why = [];
    const jobSkills = (job.skills || []).map(s => String(s).toLowerCase().trim()).filter(Boolean);

    // Skill overlap score
    const overlap = jobSkills.filter(s => profSkills.includes(s));
    const skillScore = jobSkills.length ? (overlap.length / jobSkills.length) : 0;
    if (overlap.length) why.push(`Skills: ${overlap.slice(0, 5).join(", ")}`);

    // Text similarity score (cheap lexical match)
    const jobText = `${job.title || ""} ${job.description || ""} ${(job.skills || []).join(" ")}`;
    const jobTokens = tokenize(jobText);
    const textScore = jaccard(profTokens, jobTokens);
    if (textScore > 0.1) why.push("Similar keywords to your profile");

    // Recency boost (new jobs)
    const ageDays = Math.max(0.1, (Date.now() - new Date(job.createdAt).getTime()) / (24 * 60 * 60 * 1000));
    const recencyBoost = Math.min(1, 14 / ageDays) * 0.15; // max +0.15
    if (ageDays <= 3) why.push("Recently posted");

    // Behavior boost / penalty
    const ev = eventMap.get(job._id.toString()) || { view: 0, save: 0, apply: 0, hide: 0 };
    const behaviorBoost = Math.min(0.12, (ev.save * 0.06) + (ev.apply * 0.08) + (ev.view * 0.01));
    const hidePenalty = Math.min(0.5, ev.hide * 0.25);

    // Saved flag (strong UX signal)
    const savedBoost = savedSet.has(job._id.toString()) ? 0.08 : 0;

    // Optional embedding similarity
    let embScore = 0;
    if (profEmb?.length) {
      let jobEmb = job.embedding || [];
      if (!jobEmb.length) {
        const emb = await embedText(jobText);
        if (emb.length) {
          await Job.updateOne({ _id: job._id }, { $set: { embedding: emb } });
          jobEmb = emb;
        }
      }
      if (jobEmb?.length) {
        embScore = Math.max(0, cosine(profEmb, jobEmb)); // 0..1
        if (embScore > 0.35) why.push("AI semantic match");
      }
    }

    // Final score
    // weights chosen for MVP feel-good ranking
    const score =
      (skillScore * 0.55) +
      (textScore * 0.20) +
      (embScore * 0.30) +
      recencyBoost +
      behaviorBoost +
      savedBoost -
      hidePenalty;

    scored.push({ ...job, matchScore: Number(score.toFixed(4)), matchWhy: why.length ? why : ["General match"] });
  }

  scored.sort((a, b) => b.matchScore - a.matchScore);

  return scored.slice(0, limit);
}
