export class ChatController {
    constructor(sendMessageUseCase, getMessagesUseCase) {
        this.sendMessageUseCase = sendMessageUseCase;
        this.getMessagesUseCase = getMessagesUseCase;
    }

    async send(req, res) {
        try {
            const senderId = req.user.id;
            const { receiverId, content } = req.body;
            const message = await this.sendMessageUseCase.execute({ senderId, receiverId, content });
            res.status(201).json(message);
        } catch (error) {
            res.status(400).json({ message: error.message });
        }
    }

    async getHistory(req, res) {
        try {
            const user1Id = req.user.id;
            const user2Id = req.params.receiverId;
            const messages = await this.getMessagesUseCase.execute(user1Id, user2Id);
            res.json(messages);
        } catch (error) {
            res.status(500).json({ message: error.message });
        }
    }
}
