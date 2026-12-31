const {getMessage,sendMessage, editMessage, deleteMessage} = require("../services/message.service");
const { getIO } = require("../sockets");

const sendMessageController  =async (req,res) => {
    const serverId= req.params.id;
    const userId =req.user.id;
    const channelId = req.params.channelId

    const {content, replyToId} = req.body

    const message= await sendMessage({
        serverId,
        channelId,
        userId,
        content,
        replyToId
    })

    const io = getIO()

    const roomName= `channel:${channelId}`
    console.log("Broadcasting to:",roomName);
    
console.log(
    "Connected sockets:",
    io.sockets.adapter.rooms.get(roomName)
);
    io.to(roomName).emit("message:new",message)

     return res.status(201).json({
        success: true,
        message: "Message sent successfully",
        data: {
            message
        }
    });
}

const getMessagesController = async (req,res) => {
    const serverId = req.params.id;
    const channelId = req.params.channelId;

    const {limit,cursor} = req.validatedQuery;

    const result = await getMessage({
        serverId,
        channelId,
        limit,
        cursor
    })

    return res.status(200).json({
        success:true,
        message:"Message fethced successfully",
        data:result
    })
}

const editMessageController = async (req,res) => {
    const serverId= req.params.id;
    const channelId = req.params.channelId;
    const messageId = req.params.messageId;
    const  userId =  req.user.id

    const {content} = req.body

    const message =await editMessage({
        serverId,
        channelId,
        messageId,
        userId,
        content
    })

    const  io = getIO()

    const roomName= `channel:${channelId}`
    
    io.to(roomName).emit("message:updated",message)

    return res.status(200).json({
        success: true,
        message: "Message edited successfully",
        data: {
            message
        }
    });
}

const deleteMessageController = async (req, res) => {

    const serverId = req.params.id;
    const channelId = req.params.channelId;
    const messageId = req.params.messageId;
    const userId = req.user.id;

    const deletedMessage = await deleteMessage({
        serverId,
        channelId,
        messageId,
        userId
    });

    const io = getIO()
    const roomName = `channel:${channelId}`

    io.to(roomName).emit("message:deleted",deletedMessage)

    return res.status(200).json({
        success: true,
        message: "Message deleted successfully",
        data: {
            message: deletedMessage
        }
    });
};
module.exports = {sendMessageController,getMessagesController,editMessageController,deleteMessageController}
