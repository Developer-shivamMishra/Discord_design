const express = require('express');
const validate = require('../middlewares/validate.middleware');
const { registerSchema } = require('../validators/auth.validator');
const registerController = require('../controllers/auth.controllers');

const  authRouter = express.Router();

authRouter.post('/register',validate(registerSchema),registerController)


module.exports = authRouter