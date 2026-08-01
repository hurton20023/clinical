import { Router } from 'express';
import { AuthController } from './AuthController';

const router = Router();
const authController = new AuthController();

router.post('/login', authController.login.bind(authController));

export default router;
