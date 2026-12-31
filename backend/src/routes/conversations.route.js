const express = require("express")
const authMiddleware = require("../middlewares/auth.middleware")
const createDirectConversationSchema = require("../validators/conversation.validator")
const validate = require("../middlewares/validate.middleware")
const { createDirectConversationController, getMyConversationController, sendConversationMessageController, getConversationMessagesController } = require("../controllers/conversation.controller")
const { createMessageSchema, getMessageSchema } = require("../validators/message.validator")
const validateQuery = require("../middlewares/query.middleware")

const ConvoRotuer = express.Router()



ConvoRotuer.post("/direct",authMiddleware,validate(createDirectConversationSchema),createDirectConversationController)

ConvoRotuer.get("/",authMiddleware,getMyConversationController)

ConvoRotuer.post("/:conversationId/messages",authMiddleware,validate(createMessageSchema),sendConversationMessageController)

ConvoRotuer.get("/:conversationId/messages",authMiddleware,validateQuery(getMessageSchema),getConversationMessagesController)

module.exports = ConvoRotuer