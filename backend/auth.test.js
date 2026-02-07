import request from 'supertest';
import express from 'express';
import authRoutes from './routes/authRoutes.js';
import prisma from './prisma.js';

const app = express();
app.use(express.json());
app.use('/api/auth', authRoutes);

describe('Auth Endpoints', () => {
    let testUserEmail = `test-${Date.now()}@example.com`;

    afterAll(async () => {
        try {
            await prisma.user.deleteMany({
                where: { email: testUserEmail }
            });
        } catch (e) { }
        await prisma.$disconnect();
    });

    it('should register a new user', async () => {
        const res = await request(app)
            .post('/api/auth/register')
            .send({
                name: 'Test Artist',
                email: testUserEmail,
                password: 'password123',
                role: 'CANDIDATE'
            });

        expect(res.statusCode).toEqual(201);
        expect(res.body).toHaveProperty('token');
    });

    it('should login an existing user', async () => {
        const res = await request(app)
            .post('/api/auth/login')
            .send({
                email: testUserEmail,
                password: 'password123'
            });

        expect(res.statusCode).toEqual(200);
        expect(res.body).toHaveProperty('token');
    });
});
