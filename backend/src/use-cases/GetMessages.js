export class GetMessages {
    constructor(messageRepository) {
        this.messageRepository = messageRepository;
    }

    async execute(user1Id, user2Id) {
        return await this.messageRepository.findBetweenUsers(user1Id, user2Id);
    }
}
