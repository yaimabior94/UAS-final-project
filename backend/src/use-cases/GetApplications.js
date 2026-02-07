export class GetApplications {
    constructor(applicationRepository) {
        this.applicationRepository = applicationRepository;
    }

    async execute({ jobId = null, userId = null } = {}) {
        if (jobId) {
            return await this.applicationRepository.findByJobId(jobId);
        }
        if (userId) {
            return await this.applicationRepository.findByUserId(userId);
        }
        return await this.applicationRepository.findAll();
    }
}
