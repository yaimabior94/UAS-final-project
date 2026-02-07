import { v4 as uuidv4 } from 'uuid';
import { Job } from '../entities/Job.js';

export class CreateJob {
    constructor(jobRepository) {
        this.jobRepository = jobRepository;
    }

    async execute(jobData) {
        const job = new Job({
            id: uuidv4(),
            ...jobData
        });

        return await this.jobRepository.create(job);
    }
}
