import { z } from "zod";
import Job from "../models/Job.js";
import SavedJob from "../models/SavedJob.js";
import Event from "../models/Event.js";

const JobCreateSchema = z.object({
  title: z.string().min(5),
  description: z.string().min(20),
  skills: z.array(z.string()).default([]),
  experienceLevel: z.enum(["entry", "intermediate", "expert"]).default("intermediate"),
  jobType: z.enum(["hourly", "fixed"]).default("fixed"),
  budgetMin: z.number().default(50),
  budgetMax: z.number().default(300),
  location: z.string().optional(),
});

export async function createJob(req, res) {
  const parsed = JobCreateSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ ok: false, message: parsed.error.issues?.[0]?.message || "Invalid data" });

  const job = await Job.create({ ...parsed.data, clientId: req.user.id, status: "open" });
  res.json({ ok: true, job });
}

export async function listJobs(req, res) {
  const {
    q = "",
    skills = "",
    experienceLevel,
    jobType,
    status = "open",
    page = "1",
    limit = "10",
  } = req.query;

  const pageNum = Math.max(1, Number(page) || 1);
  const lim = Math.min(50, Math.max(1, Number(limit) || 10));

  const filter = {};
  if (status) filter.status = status;
  if (experienceLevel) filter.experienceLevel = experienceLevel;
  if (jobType) filter.jobType = jobType;

  if (q) {
    filter.$or = [
      { title: { $regex: q, $options: "i" } },
      { description: { $regex: q, $options: "i" } },
      { skills: { $regex: q, $options: "i" } },
    ];
  }

  if (skills) {
    const arr = String(skills).split(",").map(s => s.trim()).filter(Boolean);
    if (arr.length) filter.skills = { $in: arr };
  }

  const total = await Job.countDocuments(filter);
  const jobs = await Job.find(filter).sort({ createdAt: -1 }).skip((pageNum - 1) * lim).limit(lim).lean();

  res.json({ ok: true, jobs, pagination: { total, page: pageNum, limit: lim, pages: Math.ceil(total / lim) } });
}

export async function getJob(req, res) {
  const job = await Job.findById(req.params.id).lean();
  if (!job) return res.status(404).json({ ok: false, message: "Job not found" });

  // Track view event for freelancers (optional)
  if (req.user?.role === "freelancer") {
    await Event.create({ userId: req.user.id, jobId: job._id, eventType: "view" });
  }

  res.json({ ok: true, job });
}

export async function myClientJobs(req, res) {
  const jobs = await Job.find({ clientId: req.user.id }).sort({ createdAt: -1 }).lean();
  res.json({ ok: true, jobs });
}

export async function closeJob(req, res) {
  const job = await Job.findOne({ _id: req.params.id, clientId: req.user.id });
  if (!job) return res.status(404).json({ ok: false, message: "Job not found" });
  job.status = "closed";
  await job.save();
  res.json({ ok: true, job });
}

export async function toggleSaveJob(req, res) {
  const jobId = req.params.id;
  const freelancerId = req.user.id;

  const existing = await SavedJob.findOne({ freelancerId, jobId });
  if (existing) {
    await SavedJob.deleteOne({ _id: existing._id });
    res.json({ ok: true, saved: false });
  } else {
    await SavedJob.create({ freelancerId, jobId });
    await Event.create({ userId: freelancerId, jobId, eventType: "save" });
    res.json({ ok: true, saved: true });
  }
}

export async function listSavedJobs(req, res) {
  const saved = await SavedJob.find({ freelancerId: req.user.id }).populate("jobId").sort({ createdAt: -1 });
  const jobs = saved.map(s => s.jobId).filter(Boolean);
  res.json({ ok: true, jobs });
}

export async function hideJob(req, res) {
  await Event.create({ userId: req.user.id, jobId: req.params.id, eventType: "hide" });
  res.json({ ok: true });
}
