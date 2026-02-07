import db from '../../db.js';

export class UserRepository {
    async findByUsername(username) {
        await db.read();
        return db.data.users.find(u => u.username === username);
    }

    async findById(id) {
        await db.read();
        return db.data.users.find(u => u.id === id);
    }

    async update(id, data) {
        await db.read();
        const index = db.data.users.findIndex(u => u.id === id);
        if (index !== -1) {
            db.data.users[index] = { ...db.data.users[index], ...data };
            await db.write();
            return db.data.users[index];
        }
        return null;
    }
}
