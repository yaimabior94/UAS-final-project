import prisma from "../prisma.js";
import asyncHandler from "express-async-handler";

// @desc    Apply for a job
// @route   POST /api/applications/:jobId
// @access  Private/Candidate
const applyForJob = asyncHandler(async (req, res) => {
    const { resume } = req.body;
    const jobId = req.params.jobId;

    const job = await prisma.job.findUnique({
        where: { id: jobId }
    });

    if (!job) {
        res.status(404);
        throw new Error("Job not found");
    }

    const existingApplication = await prisma.application.findUnique({
        where: {
            jobId_userId: {
                jobId,
                userId: req.user.id
            }
        }
    });

    if (existingApplication) {
        res.status(400);
        throw new Error("You have already applied for this job");
    }

    const application = await prisma.application.create({
        data: {
            jobId,
            userId: req.user.id,
            resume,
        }
    });

    res.status(201).json(application);
});

// @desc    Get current user's applications
// @route   GET /api/applications/my
// @access  Private/Candidate
const getMyApplications = asyncHandler(async (req, res) => {
    const applications = await prisma.application.findMany({
        where: { userId: req.user.id },
        include: {
            job: {
                select: { title: true, company: true, location: true }
            }
        },
        orderBy: { createdAt: 'desc' }
    });
    res.json(applications);
});

// @desc    Get applications for a job (for poster/admin)
// @route   GET /api/applications/job/:jobId
// @access  Private/Admin
const getJobApplications = asyncHandler(async (req, res) => {
    const jobId = req.params.jobId;

    const job = await prisma.job.findUnique({
        where: { id: jobId }
    });

    if (!job) {
        res.status(404);
        throw new Error("Job not found");
    }

    // Check if owner
    if (job.posterId !== req.user.id && req.user.role !== 'ADMIN') {
        res.status(403);
        throw new Error("Not authorized to view these applications");
    }

    const applications = await prisma.application.findMany({
        where: { jobId },
        include: {
            user: {
                select: { name: true, email: true }
            }
        },
        orderBy: { createdAt: 'desc' }
    });
    res.json(applications);
});

// @desc    Update application status
// @route   PUT /api/applications/:id
// @access  Private/Admin
const updateApplicationStatus = asyncHandler(async (req, res) => {
    const { status } = req.body;
    const application = await prisma.application.findUnique({
        where: { id: req.params.id },
        include: { job: true }
    });

    if (!application) {
        res.status(404);
        throw new Error("Application not found");
    }

    if (application.job.posterId !== req.user.id && req.user.role !== 'ADMIN') {
        res.status(403);
        throw new Error("Not authorized to update this application");
    }

    const updatedApplication = await prisma.application.update({
        where: { id: req.params.id },
        data: { status }
    });

    res.json(updatedApplication);
});

export { applyForJob, getMyApplications, getJobApplications, updateApplicationStatus };
