import { z } from "zod";
import Proposal from "../models/Proposal.js";
import Job from "../models/Job.js";
import Event from "../models/Event.js";

const ApplySchema = z.object({
  coverLetter: z.string().min(10),
  bidType: z.enum(["hourly", "fixed"]).default("fixed"),
  bidAmount: z.number().min(1),
});

export async function applyToJob(req, res) {
  const jobId = req.params.jobId;

  const parsed = ApplySchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ ok: false, message: parsed.error.issues?.[0]?.message || "Invalid proposal" });

  const job = await Job.findById(jobId);
  if (!job || job.status !== "open") return res.status(404).json({ ok: false, message: "Job not available" });

  const proposal = await Proposal.create({
    jobId,
    freelancerId: req.user.id,
    ...parsed.data,
  });

  job.proposalsCount += 1;
  await job.save();

  await Event.create({ userId: req.user.id, jobId, eventType: "apply" });

  res.json({ ok: true, proposal });
}

export async function myApplied(req, res) {
  const list = await Proposal.find({ freelancerId: req.user.id })
    .populate("jobId")
    .sort({ createdAt: -1 });

  res.json({ ok: true, proposals: list });
}

export async function applicantsForJob(req, res) {
  const jobId = req.params.jobId;
  // In production: verify job belongs to client
  const list = await Proposal.find({ jobId }).populate("freelancerId", "name email").sort({ createdAt: -1 });
  res.json({ ok: true, proposals: list });
}

export async function updateProposalStatus(req, res) {
  const { status } = req.body;
  const allowed = new Set(["submitted", "shortlisted", "hired", "rejected"]);
  if (!allowed.has(status)) return res.status(400).json({ ok: false, message: "Invalid status" });

  const proposal = await Proposal.findById(req.params.id);
  if (!proposal) return res.status(404).json({ ok: false, message: "Proposal not found" });

  proposal.status = status;
  await proposal.save();

  res.json({ ok: true, proposal });
}
