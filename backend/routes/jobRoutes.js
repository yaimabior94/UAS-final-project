import express from "express";
import {
    getJobs,
    getJobById,
    createJob,
    updateJob,
    deleteJob,
} from "../controllers/jobController.js";
import { protect, admin } from "../middleware/auth.js";
import validate from "../middleware/validateMiddleware.js";
import { jobSchema } from "../utils/validationSchemas.js";

const router = express.Router();

router.route("/")
    .get(getJobs)
    .post(protect, admin, validate(jobSchema), createJob);

router.route("/:id")
    .get(getJobById)
    .put(protect, admin, validate(jobSchema), updateJob)
    .delete(protect, admin, deleteJob);

export default router;
