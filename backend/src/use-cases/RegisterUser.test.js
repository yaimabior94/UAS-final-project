import { describe, it, expect, vi } from 'vitest';
import { RegisterUser } from './RegisterUser.js';
import bcrypt from 'bcrypt';

describe('RegisterUser', () => {
    it('should register a new user successfully', async () => {
        const mockUserRepository = {
            findByUsername: vi.fn().mockResolvedValue(null),
            create: vi.fn().mockImplementation(user => Promise.resolve(user))
        };
        const registerUser = new RegisterUser(mockUserRepository);

        const userData = {
            username: 'testuser',
            password: 'password123',
            role: 'member'
        };

        const result = await registerUser.execute(userData);

        expect(result.username).toBe(userData.username);
        expect(mockUserRepository.findByUsername).toHaveBeenCalledWith(userData.username);
        expect(mockUserRepository.create).toHaveBeenCalled();

        const isMatch = await bcrypt.compare(userData.password, result.password);
        expect(isMatch).toBe(true);
    });

    it('should throw an error if user already exists', async () => {
        const mockUserRepository = {
            findByUsername: vi.fn().mockResolvedValue({ id: '1', username: 'testuser' }),
            create: vi.fn()
        };
        const registerUser = new RegisterUser(mockUserRepository);

        const userData = {
            username: 'testuser',
            password: 'password123',
            role: 'member'
        };

        await expect(registerUser.execute(userData)).rejects.toThrow('User already exists');
    });
});
