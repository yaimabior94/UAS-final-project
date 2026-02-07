import express from 'express';
import { ApplicationRepository } from '../repositories/ApplicationRepository.js';
import { ApplyForJob } from '../use-cases/ApplyForJob.js';
import { GetApplications } from '../use-cases/GetApplications.js';
import { UpdateApplicationStatus } from '../use-cases/UpdateApplicationStatus.js';
import { ApplicationController } from '../controllers/ApplicationController.js';
import { authMiddleware, roleMiddleware } from '../middleware/authMiddleware.js';
import { upload } from '../middleware/multerConfig.js';
import validate from '../../middleware/validateMiddleware.js';
import { applicationSchema } from '../utils/validationSchemas.js';

const router = express.Router();

const applicationRepository = new ApplicationRepository();
const applyForJob = new ApplyForJob(applicationRepository);
const getApplications = new GetApplications(applicationRepository);
const updateApplicationStatus = new UpdateApplicationStatus(applicationRepository);
const applicationController = new ApplicationController(applyForJob, getApplications, updateApplicationStatus);

// Protected - Members can apply or see their own
router.post('/', authMiddleware, roleMiddleware(['member']), upload.single('resume'), validate(applicationSchema), (req, res) => applicationController.apply(req, res));
router.get('/my-applications', authMiddleware, roleMiddleware(['member']), (req, res) => applicationController.getMyApplications(req, res));

// Protected - Admin can view all or by job
router.get('/', authMiddleware, roleMiddleware(['admin']), (req, res) => applicationController.getAll(req, res));
router.get('/job/:jobId', authMiddleware, roleMiddleware(['admin']), (req, res) => applicationController.getByJob(req, res));
router.patch('/:id/status', authMiddleware, roleMiddleware(['admin']), (req, res) => applicationController.updateStatus(req, res));

export default router;
