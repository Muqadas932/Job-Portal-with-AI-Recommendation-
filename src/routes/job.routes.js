import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/auth.js";
import {
  createJob,
  listJobs,
  getJob,
  myClientJobs,
  closeJob,
  toggleSaveJob,
  listSavedJobs,
  hideJob,
} from "../controllers/job.controller.js";

const router = Router();

router.get("/", requireAuth, listJobs);
router.get("/saved", requireAuth, requireRole("freelancer"), listSavedJobs);
router.get("/mine", requireAuth, requireRole("client"), myClientJobs);

router.post("/", requireAuth, requireRole("client"), createJob);
router.get("/:id", requireAuth, getJob);
router.post("/:id/save", requireAuth, requireRole("freelancer"), toggleSaveJob);
router.post("/:id/hide", requireAuth, requireRole("freelancer"), hideJob);
router.post("/:id/close", requireAuth, requireRole("client"), closeJob);

export default router;
