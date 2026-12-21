const express = require('express');
const validate = require('../middlewares/validate.middleware');
const { registerSchema, loginSchema, verifyEmailShema, forgotPasowordSchema, resetPasswordSchema } = require('../validators/auth.validator');
const {registerController,loginController, refreshController, logoutController, sendVerificationController, verifyEmailCotroller, forgotPasswordController, resetPasswordController} = require('../controllers/auth.controllers');
const authMiddleware = require('../middlewares/auth.middleware');

const  authRouter = express.Router();

authRouter.post('/register',validate(registerSchema),registerController)
authRouter.post('/login',validate(loginSchema),loginController)
authRouter.post('/refresh',refreshController)
authRouter.post('/logout',logoutController)
authRouter.post('/send-verification',authMiddleware,sendVerificationController)
authRouter.post('/verify-email',validate(verifyEmailShema),verifyEmailCotroller)
authRouter.post('/forgot-pass',validate(forgotPasowordSchema),forgotPasswordController)
authRouter.post('/reset-pass',validate(resetPasswordSchema),resetPasswordController)


module.exports = authRouter