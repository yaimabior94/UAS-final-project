import prisma from "../prisma.js";
import asyncHandler from "express-async-handler";

// @desc    Get all jobs
// @route   GET /api/jobs
// @access  Public
const getJobs = asyncHandler(async (req, res) => {
    const jobs = await prisma.job.findMany({
        include: {
            poster: {
                select: { name: true, company: true }
            }
        },
        orderBy: { createdAt: 'desc' }
    });
    res.json(jobs);
});

// @desc    Get job by ID
// @route   GET /api/jobs/:id
// @access  Public
const getJobById = asyncHandler(async (req, res) => {
    const job = await prisma.job.findUnique({
        where: { id: req.params.id },
        include: {
            poster: {
                select: { name: true, company: true }
            }
        }
    });

    if (job) {
        res.json(job);
    } else {
        res.status(404);
        throw new Error("Job not found");
    }
});

// @desc    Create a job
// @route   POST /api/jobs
// @access  Private/Admin
const createJob = asyncHandler(async (req, res) => {
    const { title, description, company, location, salary, type } = req.body;

    const job = await prisma.job.create({
        data: {
            title,
            description,
            company,
            location,
            salary,
            type,
            posterId: req.user.id,
        },
    });

    res.status(201).json(job);
});

// @desc    Update a job
// @route   PUT /api/jobs/:id
// @access  Private/Admin
const updateJob = asyncHandler(async (req, res) => {
    const { title, description, company, location, salary, type } = req.body;

    const job = await prisma.job.findUnique({
        where: { id: req.params.id }
    });

    if (!job) {
        res.status(404);
        throw new Error("Job not found");
    }

    // Check if user is the poster or admin
    if (job.posterId !== req.user.id && req.user.role !== 'ADMIN') {
        res.status(403);
        throw new Error("Not authorized to update this job");
    }

    const updatedJob = await prisma.job.update({
        where: { id: req.params.id },
        data: { title, description, company, location, salary, type },
    });

    res.json(updatedJob);
});

// @desc    Delete a job
// @route   DELETE /api/jobs/:id
// @access  Private/Admin
const deleteJob = asyncHandler(async (req, res) => {
    const job = await prisma.job.findUnique({
        where: { id: req.params.id }
    });

    if (!job) {
        res.status(404);
        throw new Error("Job not found");
    }

    if (job.posterId !== req.user.id && req.user.role !== 'ADMIN') {
        res.status(403);
        throw new Error("Not authorized to delete this job");
    }

    await prisma.job.delete({
        where: { id: req.params.id },
    });

    res.json({ message: "Job removed" });
});

export { getJobs, getJobById, createJob, updateJob, deleteJob };
