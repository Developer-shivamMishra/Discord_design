const { addMessageReaction, removeMessageReaction } = require("../services/reaction.service");
const { getIO } = require("../sockets");

const addReactionController = async (req,res) => {
    const serverId=req.params.id;
    const  messageId = req.params.messageId;
    const channelId = req.params.channelId;
    const userId = req.user.id

    const{emoji} = req.body

    const  reaction= await addMessageReaction({
        serverId,channelId,messageId,userId,emoji
    })

    if(reaction.added){
        const io = getIO();

        const roomName = `channel:${channelId}`
        io.to(roomName).emit("reaction:added",{
            channelId,messageId,userId,emoji
        })
    }

      return res.status(200).json({
        success: true,
        message: reaction.added
            ? "Reaction added successfully"
            : "Reaction already exists",
        data: {
            reaction
        }
    });
}

const removeReactionController = async (req,res) => {
    const serverId = req.params.id;
    const channelId = req.params.channelId;
    const messageId =req.params.messageId;
    const userId = req.user.id;

    const {emoji} = req.body

    const reaction = await removeMessageReaction({
        serverId,
        channelId,
        messageId,
        userId,emoji
    })
     if (reaction.removed) {

        const io = getIO();

        const roomName = `channel:${channelId}`;

        io.to(roomName).emit("reaction:removed", {
            channelId,
            messageId,
            userId,
            emoji
        });
    }

    return res.status(200).json({
        success:true,
        message:reaction.removed ? "Reaction removed successfully":"Reaction does not exist",
        data:{
            reaction
        }
    })
}

module.exports = {
    addReactionController,removeReactionController
}