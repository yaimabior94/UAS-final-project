export class GetJobById {
    constructor(jobRepository) {
        this.jobRepository = jobRepository;
    }

    async execute(id) {
        return await this.jobRepository.findById(id);
    }
}
