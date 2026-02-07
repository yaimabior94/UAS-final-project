export class UserController {
    constructor(updateUserProfileUseCase) {
        this.updateUserProfileUseCase = updateUserProfileUseCase;
    }

    async updateProfile(req, res) {
        try {
            const userId = req.user.id;
            const profileData = req.body;
            const updatedUser = await this.updateUserProfileUseCase.execute(userId, profileData);

            if (!updatedUser) {
                return res.status(404).json({ message: 'User not found' });
            }

            // Return user without password
            const { password, ...userWithoutPassword } = updatedUser;
            res.json(userWithoutPassword);
        } catch (error) {
            res.status(400).json({ message: error.message });
        }
    }
}
