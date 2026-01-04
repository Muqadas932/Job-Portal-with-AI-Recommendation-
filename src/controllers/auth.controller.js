import bcrypt from "bcryptjs";
import { z } from "zod";
import User from "../models/User.js";
import FreelancerProfile from "../models/FreelancerProfile.js";
import { signToken } from "../utils/tokens.js";

const RegisterSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
  role: z.enum(["freelancer", "client"]),
});

export async function register(req, res) {
  const parsed = RegisterSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ ok: false, message: parsed.error.issues?.[0]?.message || "Invalid data" });

  const { name, email, password, role } = parsed.data;

  const exists = await User.findOne({ email });
  if (exists) return res.status(409).json({ ok: false, message: "Email already registered" });

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({ name, email, passwordHash, role });

  // Create empty freelancer profile if role is freelancer
  if (role === "freelancer") {
    await FreelancerProfile.create({ userId: user._id, title: "", bio: "", skills: [] });
  }

  const token = signToken(user);
  res.json({ ok: true, token, user: { id: user._id, name: user.name, email: user.email, role: user.role } });
}

const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export async function login(req, res) {
  const parsed = LoginSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ ok: false, message: "Invalid credentials" });

  const { email, password } = parsed.data;

  const user = await User.findOne({ email });
  if (!user) return res.status(401).json({ ok: false, message: "Invalid credentials" });
  if (user.status !== "active") return res.status(403).json({ ok: false, message: "Account blocked" });

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return res.status(401).json({ ok: false, message: "Invalid credentials" });

  const token = signToken(user);
  res.json({ ok: true, token, user: { id: user._id, name: user.name, email: user.email, role: user.role } });
}

export async function me(req, res) {
  res.json({ ok: true, user: req.user });
}
