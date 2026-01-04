import Job from "../models/Job.js";
import { getBestMatchesForFreelancer } from "../services/recommendation.js";

export async function bestMatches(req, res) {
  const jobs = await getBestMatchesForFreelancer({ freelancerUserId: req.user.id, limit: 30 });

  // ✅ show only jobs with matchScore >= 0.25 (25%)
  const filtered = jobs.filter(j => (j.matchScore ?? 0) >= 0.25);

  res.json({ ok: true, jobs: filtered });
}


export async function mostRecent(req, res) {
  const jobs = await Job.find({ status: "open" }).sort({ createdAt: -1 }).limit(100).lean();
  res.json({ ok: true, jobs });
}
