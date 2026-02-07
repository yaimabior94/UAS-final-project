import express from "express";
import {
    applyForJob,
    getMyApplications,
    getJobApplications,
    updateApplicationStatus,
} from "../controllers/applicationController.js";
import { protect, admin } from "../middleware/auth.js";

const router = express.Router();

router.get("/my", protect, getMyApplications);
router.post("/:jobId", protect, applyForJob);
router.get("/job/:jobId", protect, admin, getJobApplications);
router.put("/:id", protect, admin, updateApplicationStatus);

export default router;
