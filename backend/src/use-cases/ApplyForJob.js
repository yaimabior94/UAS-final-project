import { v4 as uuidv4 } from 'uuid';
import { Application } from '../entities/Application.js';

export class ApplyForJob {
    constructor(applicationRepository) {
        this.applicationRepository = applicationRepository;
    }

    async execute({ jobId, userId, resumeUrl }) {
        // We could add validation here to check if job exists, or if user already applied
        const application = new Application({
            id: uuidv4(),
            jobId,
            userId,
            resumeUrl,
            status: 'pending',
            appliedAt: new Date().toISOString()
        });

        return await this.applicationRepository.create(application);
    }
}
