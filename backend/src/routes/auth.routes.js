const express = require('express');
const validate = require('../middlewares/validate.middleware');
const { registerSchema, loginSchema } = require('../validators/auth.validator');
const {registerController,loginController, refreshController, logoutController} = require('../controllers/auth.controllers');

const  authRouter = express.Router();

authRouter.post('/register',validate(registerSchema),registerController)
authRouter.post('/login',validate(loginSchema),loginController)
authRouter.post('/refresh',refreshController)
authRouter.post('/logout',logoutController)


module.exports = authRouter