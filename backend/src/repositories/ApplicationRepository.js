import db from '../../db.js';

export class ApplicationRepository {
    async create(application) {
        await db.read();
        db.data.applications.push(application);
        await db.write();
        return application;
    }

    async findByJobId(jobId) {
        await db.read();
        return db.data.applications.filter(a => a.jobId === jobId);
    }

    async findByUserId(userId) {
        await db.read();
        return db.data.applications.filter(a => a.userId === userId);
    }

    async findById(id) {
        await db.read();
        return db.data.applications.find(a => a.id === id);
    }

    async updateStatus(id, status) {
        await db.read();
        const index = db.data.applications.findIndex(a => a.id === id);
        if (index !== -1) {
            db.data.applications[index].status = status;
            await db.write();
            return db.data.applications[index];
        }
        return null;
    }

    async findAll() {
        await db.read();
        return db.data.applications;
    }
}
