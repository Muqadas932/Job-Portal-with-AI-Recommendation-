import { z } from "zod";
import FreelancerProfile from "../models/FreelancerProfile.js";

const ProfileSchema = z.object({
  title: z.string().optional(),
  bio: z.string().optional(),
  skills: z.array(z.string()).optional(),
  hourlyRate: z.number().optional(),
  location: z.string().optional(),
  languages: z.array(z.string()).optional(),
  portfolio: z.array(z.object({ title: z.string(), url: z.string() })).optional(),
});

export async function getMyProfile(req, res) {
  const profile = await FreelancerProfile.findOne({ userId: req.user.id }).lean();
  res.json({ ok: true, profile });
}

export async function upsertMyProfile(req, res) {
  const parsed = ProfileSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ ok: false, message: "Invalid profile data" });

  const updated = await FreelancerProfile.findOneAndUpdate(
    { userId: req.user.id },
    { $set: parsed.data, $setOnInsert: { userId: req.user.id } },
    { new: true, upsert: true }
  ).lean();

  // Note: embedding is computed lazily at recommendation time.
  res.json({ ok: true, profile: updated });
}
