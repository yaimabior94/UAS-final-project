import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';

export class LoginUser {
    constructor(userRepository) {
        this.userRepository = userRepository;
        this.secretKey = process.env.SECRET_KEY || 'your_secret_key';
    }

    async execute({ username, password }) {
        const user = await this.userRepository.findByUsername(username);
        if (!user) {
            throw new Error('Invalid credentials');
        }

        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            throw new Error('Invalid credentials');
        }

        const token = jwt.sign(
            { id: user.id, role: user.role },
            this.secretKey,
            { expiresIn: '1h' }
        );

        const { password: userPassword, ...userDetails } = user;
        return { token, ...userDetails };
    }
}
