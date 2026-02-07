export class UpdateApplicationStatus {
    constructor(applicationRepository) {
        this.applicationRepository = applicationRepository;
    }

    async execute({ id, status }) {
        const application = await this.applicationRepository.findById(id);
        if (!application) {
            throw new Error('Application not found');
        }

        const validStatuses = ['pending', 'accepted', 'rejected'];
        if (!validStatuses.includes(status)) {
            throw new Error('Invalid status');
        }

        return await this.applicationRepository.updateStatus(id, status);
    }
}
