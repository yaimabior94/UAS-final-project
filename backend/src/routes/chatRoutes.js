import express from 'express';
import { MessageRepository } from '../repositories/MessageRepository.js';
import { SendMessage } from '../use-cases/SendMessage.js';
import { GetMessages } from '../use-cases/GetMessages.js';
import { ChatController } from '../controllers/ChatController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router();

const messageRepository = new MessageRepository();
const sendMessage = new SendMessage(messageRepository);
const getMessages = new GetMessages(messageRepository);
const chatController = new ChatController(sendMessage, getMessages);

router.post('/send', authMiddleware, (req, res) => chatController.send(req, res));
router.get('/history/:receiverId', authMiddleware, (req, res) => chatController.getHistory(req, res));

export default router;
