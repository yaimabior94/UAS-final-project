import express from 'express';
import { UserRepository } from '../repositories/UserRepository.js';
import { RegisterUser } from '../use-cases/RegisterUser.js';
import { LoginUser } from '../use-cases/LoginUser.js';
import { AuthController } from '../controllers/AuthController.js';
import validate from '../../middleware/validateMiddleware.js';
import { registerSchema, loginSchema } from '../utils/validationSchemas.js';

const router = express.Router();

const userRepository = new UserRepository();
const registerUser = new RegisterUser(userRepository);
const loginUser = new LoginUser(userRepository);
const authController = new AuthController(registerUser, loginUser);

router.post('/register', validate(registerSchema), (req, res) => authController.register(req, res));
router.post('/login', validate(loginSchema), (req, res) => authController.login(req, res));

export default router;
