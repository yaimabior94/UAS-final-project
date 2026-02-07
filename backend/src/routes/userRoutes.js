import express from 'express';
import { UserRepository } from '../repositories/UserRepository.js';
import { UpdateUserProfile } from '../use-cases/UpdateUserProfile.js';
import { UserController } from '../controllers/UserController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router();

const userRepository = new UserRepository();
const updateUserProfile = new UpdateUserProfile(userRepository);
const userController = new UserController(updateUserProfile);

// Protected profile management
router.put('/profile', authMiddleware, (req, res) => userController.updateProfile(req, res));

export default router;
