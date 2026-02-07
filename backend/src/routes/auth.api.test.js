import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import express from 'express';
import bodyParser from 'body-parser';
import cors from 'cors';
import authRoutes from './authRoutes.js';
import db from '../../db.js';
import fs from 'fs';

const app = express();
app.use(cors());
app.use(bodyParser.json());
app.use('/auth', authRoutes);

describe('Auth API', () => {
    beforeAll(async () => {
        // Clear test db
        await db.read();
        db.data.users = [];
        await db.write();
    });

    afterAll(() => {
        // Clean up test db file
        if (fs.existsSync('db.test.json')) {
            fs.unlinkSync('db.test.json');
        }
    });

    it('POST /auth/register should register a user', async () => {
        const res = await request(app)
            .post('/auth/register')
            .send({
                username: 'apiuser',
                password: 'password123',
                role: 'member'
            });

        expect(res.status).toBe(201);
        expect(res.body.message).toBe('User registered successfully');
    });

    it('POST /auth/login should return a token', async () => {
        const res = await request(app)
            .post('/auth/login')
            .send({
                username: 'apiuser',
                password: 'password123'
            });

        expect(res.status).toBe(200);
        expect(res.body.token).toBeDefined();
        expect(res.body.role).toBe('member');
    });
});
