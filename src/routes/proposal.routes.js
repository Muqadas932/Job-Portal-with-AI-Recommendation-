import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { applyToJob, myApplied, applicantsForJob, updateProposalStatus } from "../controllers/proposal.controller.js";

const router = Router();

router.post("/:jobId/apply", requireAuth, requireRole("freelancer"), applyToJob);
router.get("/mine", requireAuth, requireRole("freelancer"), myApplied);

router.get("/job/:jobId", requireAuth, requireRole("client"), applicantsForJob);
router.put("/:id/status", requireAuth, requireRole("client"), updateProposalStatus);

export default router;
