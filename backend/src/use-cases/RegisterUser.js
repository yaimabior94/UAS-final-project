import bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';
import { User } from '../entities/User.js';

export class RegisterUser {
    constructor(userRepository) {
        this.userRepository = userRepository;
    }

    async execute({ username, password, role }) {
        const existingUser = await this.userRepository.findByUsername(username);
        if (existingUser) {
            throw new Error('User already exists');
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const user = new User({
            id: uuidv4(),
            username,
            password: hashedPassword,
            role
        });

        return await this.userRepository.create(user);
    }
}
