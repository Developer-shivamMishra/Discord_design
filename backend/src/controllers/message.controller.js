const {getMessage,sendMessage, editMessage, deleteMessage} = require("../services/message.service");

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

    return res.status(200).json({
        success: true,
        message: "Message deleted successfully",
        data: {
            message: deletedMessage
        }
    });
};
module.exports = {sendMessageController,getMessagesController,editMessageController,deleteMessageController}
