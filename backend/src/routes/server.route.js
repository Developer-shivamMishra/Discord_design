const express = require("express")
const authMiddleware = require("../middlewares/auth.middleware")
const { createServerSchema, updateServerSchema } = require("../validators/server.validator")
const { createServerController, getMyServerController, getServerDetailsController,updateServerController, deleteServerController } = require("../controllers/server.controller")
const validate = require("../middlewares/validate.middleware")
const createInviteShema = require("../validators/invite.validator")
const {createInviteController,getServerInvitesController} = require("../controllers/invite.controller")

const ServerRouter = express.Router()

ServerRouter.post("/",authMiddleware,validate(createServerSchema),createServerController)
ServerRouter.get('/',authMiddleware,getMyServerController)
ServerRouter.get('/:id',authMiddleware,getServerDetailsController)
ServerRouter.patch('/:id',authMiddleware,validate(updateServerSchema),updateServerController)
ServerRouter.delete('/:id',authMiddleware,deleteServerController)
ServerRouter.post('/:id/invites',authMiddleware,validate(createInviteShema),createInviteController)
ServerRouter.get('/:id/invites',authMiddleware,getServerInvitesController)
module.exports = { ServerRouter}