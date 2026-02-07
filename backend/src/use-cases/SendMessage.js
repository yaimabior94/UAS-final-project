import { Message } from '../entities/Message.js';
import { v4 as uuidv4 } from 'uuid';

export class SendMessage {
    constructor(messageRepository) {
        this.messageRepository = messageRepository;
    }

    async execute({ senderId, receiverId, content }) {
        if (!content.trim()) throw new Error('Message content cannot be empty');

        const message = new Message({
            id: uuidv4(),
            senderId,
            receiverId,
            content
        });

        return await this.messageRepository.create(message);
    }
}
