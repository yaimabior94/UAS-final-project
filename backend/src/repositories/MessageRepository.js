import db from '../../db.js';

export class MessageRepository {
    async create(message) {
        await db.read();
        if (!db.data.messages) db.data.messages = [];
        db.data.messages.push(message);
        await db.write();
        return message;
    }

    async findBetweenUsers(user1Id, user2Id) {
        await db.read();
        if (!db.data.messages) return [];
        return db.data.messages.filter(m =>
            (m.senderId === user1Id && m.receiverId === user2Id) ||
            (m.senderId === user2Id && m.receiverId === user1Id)
        ).sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
    }

    async findUserChats(userId) {
        await db.read();
        if (!db.data.messages) return [];
        // Returns a unique list of user IDs this user has had conversations with
        const chats = new Set();
        db.data.messages.forEach(m => {
            if (m.senderId === userId) chats.add(m.receiverId);
            if (m.receiverId === userId) chats.add(m.senderId);
        });
        return Array.from(chats);
    }
}
