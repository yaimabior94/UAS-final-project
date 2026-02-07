import db from '../../db.js';

export class JobRepository {
    async findAll(filters = {}) {
        await db.read();
        let jobs = db.data.vacancies || [];

        if (filters.search) {
            const search = filters.search.toLowerCase();
            jobs = jobs.filter(j =>
                j.title.toLowerCase().includes(search) ||
                j.company.toLowerCase().includes(search) ||
                j.description.toLowerCase().includes(search)
            );
        }

        if (filters.location) {
            jobs = jobs.filter(j => j.location.toLowerCase().includes(filters.location.toLowerCase()));
        }

        if (filters.type) {
            jobs = jobs.filter(j => j.type === filters.type);
        }

        if (filters.category) {
            jobs = jobs.filter(j => j.category === filters.category);
        }

        return jobs;
    }

    async findById(id) {
        await db.read();
        return db.data.vacancies.find(j => j.id === id);
    }

    async create(job) {
        await db.read();
        db.data.vacancies.push(job);
        await db.write();
        return job;
    }

    async delete(id) {
        await db.read();
        const index = db.data.vacancies.findIndex(j => j.id === id);
        if (index !== -1) {
            const deleted = db.data.vacancies.splice(index, 1);
            await db.write();
            return deleted[0];
        }
        return null;
    }
}
