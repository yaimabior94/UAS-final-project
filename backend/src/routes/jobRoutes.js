import express from 'express';
import { JobRepository } from '../repositories/JobRepository.js';
import { CreateJob } from '../use-cases/CreateJob.js';
import { GetAllJobs } from '../use-cases/GetAllJobs.js';
import { GetJobById } from '../use-cases/GetJobById.js';
import { DeleteJob } from '../use-cases/DeleteJob.js';
import { JobController } from '../controllers/JobController.js';
import { authMiddleware, roleMiddleware } from '../middleware/authMiddleware.js';
import validate from '../../middleware/validateMiddleware.js';
import { jobSchema } from '../utils/validationSchemas.js';

const router = express.Router();

const jobRepository = new JobRepository();
const createJob = new CreateJob(jobRepository);
const getAllJobs = new GetAllJobs(jobRepository);
const getJobById = new GetJobById(jobRepository);
const deleteJob = new DeleteJob(jobRepository);
const jobController = new JobController(createJob, getAllJobs, getJobById, deleteJob);

// Public API
router.get('/', (req, res) => jobController.getAll(req, res));
router.get('/:id', (req, res) => jobController.getById(req, res));

// Protected - Admin only
router.post('/', authMiddleware, roleMiddleware(['admin']), validate(jobSchema), (req, res) => jobController.create(req, res));
router.delete('/:id', authMiddleware, roleMiddleware(['admin']), (req, res) => jobController.delete(req, res));

export default router;
