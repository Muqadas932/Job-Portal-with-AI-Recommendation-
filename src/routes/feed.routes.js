import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { bestMatches, mostRecent } from "../controllers/feed.controller.js";

const router = Router();

router.get("/best-matches", requireAuth, requireRole("freelancer"), bestMatches);
router.get("/most-recent", requireAuth, mostRecent);

export default router;
