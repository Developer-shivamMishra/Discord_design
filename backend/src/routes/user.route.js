const express=require('express')
const authMiddleware = require('../middlewares/auth.middleware')
const { getMeController } = require('../controllers/auth.controllers')

const userRouter = express.Router()

userRouter.get('/me',authMiddleware,getMeController)

module.exports = userRouter