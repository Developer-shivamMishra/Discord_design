const  express = require('express')
const { previewInviteController, revokeInviteController, joinInviteController } = require('../controllers/invite.controller')
const authMiddleware = require('../middlewares/auth.middleware')

const inviteRouter = express.Router()


inviteRouter.get('/:code',previewInviteController),
inviteRouter.delete('/:code',authMiddleware,revokeInviteController)
inviteRouter.post('/:code/join',authMiddleware,joinInviteController)


module.exports = inviteRouter