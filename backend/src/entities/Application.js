export class Application {
    constructor({ id, jobId, userId, status = 'pending', appliedAt = new Date().toISOString() }) {
        this.id = id;
        this.jobId = jobId;
        this.userId = userId;
        this.status = status;
        this.appliedAt = appliedAt;
    }
}
