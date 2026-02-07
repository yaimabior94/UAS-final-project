export class JobController {
    constructor(createJobUseCase, getAllJobsUseCase, getJobByIdUseCase, deleteJobUseCase) {
        this.createJobUseCase = createJobUseCase;
        this.getAllJobsUseCase = getAllJobsUseCase;
        this.getJobByIdUseCase = getJobByIdUseCase;
        this.deleteJobUseCase = deleteJobUseCase;
    }

    async create(req, res) {
        try {
            const jobData = { ...req.body, postedBy: req.user.id };
            const job = await this.createJobUseCase.execute(jobData);
            res.status(201).json(job);
        } catch (error) {
            res.status(400).json({ message: error.message });
        }
    }

    async getAll(req, res) {
        try {
            const { search, location, type, category } = req.query;
            const jobs = await this.getAllJobsUseCase.execute({ search, location, type, category });
            res.json(jobs);
        } catch (error) {
            res.status(500).json({ message: error.message });
        }
    }

    async getById(req, res) {
        try {
            const job = await this.getJobByIdUseCase.execute(req.params.id);
            if (!job) return res.status(404).json({ message: 'Job not found' });
            res.json(job);
        } catch (error) {
            res.status(500).json({ message: error.message });
        }
    }

    async delete(req, res) {
        try {
            const result = await this.deleteJobUseCase.execute(req.params.id);
            if (!result) return res.status(404).json({ message: 'Job not found' });
            res.json({ message: 'Job deleted successfully' });
        } catch (error) {
            res.status(500).json({ message: error.message });
        }
    }
}
