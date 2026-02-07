export class DeleteJob {
    constructor(jobRepository) {
        this.jobRepository = jobRepository;
    }

    async execute(id) {
        return await this.jobRepository.delete(id);
    }
}
