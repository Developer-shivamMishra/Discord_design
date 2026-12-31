const { getOrCreateDirectConversation, getMyConversations } = require("../services/conversation.service");
const { sendConversationMessage, getConversationMessages } = require("../services/message.service");
const { getIO } = require("../sockets");

const createDirectConversationController = async (req,res) => {
    
    const userId = req.user.id;
    const{targetUserId} = req.body

    const {conversation,created} = await getOrCreateDirectConversation(userId,targetUserId)

    return res.status(created ? 201 : 200).json({
        success: true,

        message: created
            ? "Conversation created successfully"
            : "Conversation already exists",

        data: {
            conversation
        }
    });
}

const getMyConversationController = async (req,res) => {
    const userId= req.user.id;

    const conversations = await getMyConversations(userId)
     return res.status(200).json({
        success: true,
        message: "Conversations fetched successfully",

        data: {
            conversations
        }
    });
}

const sendConversationMessageController  = async (req,res) => {
    
    const userId = req.user.id
    const conversationId = req.params.conversationId

    const  {content,replyToId} = req.body

    const {message,memberIds}  = await sendConversationMessage({
        conversationId,userId,content,replyToId
    })

    const io = getIO()

    const rooms = memberIds.map(
        memberId => `user:${memberId}`
    )

    io.to(rooms).emit("dm:new",message)

     return res.status(201).json({
        success: true,
        message: "Direct message sent successfully",
        data: {
            message
        }
    })
}


const getConversationMessagesController  = async (req,res) => {
    
    const userId = req.user.id
    const conversationId = req.params.conversationId
    const{limit,cursor} = req.validatedQuery

    const result = await getConversationMessages({
        conversationId,userId,limit,cursor
    })

    return res.status(200).json({
        success: true,
        message: "Direct messages fetched successfully",
        data: result
    })
}


module.exports = {
    createDirectConversationController,getMyConversationController,getConversationMessagesController,sendConversationMessageController
}