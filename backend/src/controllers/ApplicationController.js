export class ApplicationController {
    constructor(applyForJobUseCase, getApplicationsUseCase, updateApplicationStatusUseCase) {
        this.applyForJobUseCase = applyForJobUseCase;
        this.getApplicationsUseCase = getApplicationsUseCase;
        this.updateApplicationStatusUseCase = updateApplicationStatusUseCase;
    }

    async apply(req, res) {
        try {
            const { jobId, coverLetter } = req.body;
            const resumeUrl = req.file ? `/uploads/${req.file.filename}` : null;
            const application = await this.applyForJobUseCase.execute({
                jobId,
                userId: req.user.id,
                resumeUrl,
                coverLetter
            });
            res.status(201).json(application);
        } catch (error) {
            res.status(400).json({ message: error.message });
        }
    }

    async getMyApplications(req, res) {
        try {
            const applications = await this.getApplicationsUseCase.execute({ userId: req.user.id });
            res.json(applications);
        } catch (error) {
            res.status(500).json({ message: error.message });
        }
    }

    async getAll(req, res) {
        try {
            const applications = await this.getApplicationsUseCase.execute();
            res.json(applications);
        } catch (error) {
            res.status(500).json({ message: error.message });
        }
    }

    async getByJob(req, res) {
        try {
            const applications = await this.getApplicationsUseCase.execute(req.params.jobId);
            res.json(applications);
        } catch (error) {
            res.status(500).json({ message: error.message });
        }
    }

    async updateStatus(req, res) {
        try {
            const { id } = req.params;
            const { status } = req.body;
            const application = await this.updateApplicationStatusUseCase.execute({ id, status });
            res.json(application);
        } catch (error) {
            res.status(400).json({ message: error.message });
        }
    }
}
