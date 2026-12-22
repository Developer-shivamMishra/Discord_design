const express = require("express")
const authMiddleware = require("../middlewares/auth.middleware")
const { createServerSchema, updateServerSchema } = require("../validators/server.validator")
const { createServerController, getMyServerController, getServerDetailsController, updateServerController, deleteServerController } = require("../controllers/server.controller")
const validate = require("../middlewares/validate.middleware")

const ServerRouter = express.Router()

ServerRouter.post("/",authMiddleware,validate(createServerSchema),createServerController)
ServerRouter.get('/',authMiddleware,getMyServerController)
ServerRouter.get('/:id',authMiddleware,getServerDetailsController)
ServerRouter.patch('/:id',authMiddleware,validate(updateServerSchema),updateServerController)
ServerRouter.delete('/:id',authMiddleware,deleteServerController)
module.exports = { ServerRouter}