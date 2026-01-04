import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { getMyProfile, upsertMyProfile } from "../controllers/profile.controller.js";

const router = Router();

router.get("/me", requireAuth, requireRole("freelancer"), getMyProfile);
router.put("/me", requireAuth, requireRole("freelancer"), upsertMyProfile);

export default router;
