export class UpdateUserProfile {
    constructor(userRepository) {
        this.userRepository = userRepository;
    }

    async execute(userId, profileData) {
        // We only allow updating certain fields
        const { bio, skills, externalLinks, avatar } = profileData;
        const updateData = {};
        if (bio !== undefined) updateData.bio = bio;
        if (skills !== undefined) updateData.skills = skills;
        if (externalLinks !== undefined) updateData.externalLinks = externalLinks;
        if (avatar !== undefined) updateData.avatar = avatar;

        return await this.userRepository.update(userId, updateData);
    }
}
