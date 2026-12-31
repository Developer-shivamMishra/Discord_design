const { findChannelById } = require("../dao/channel.dao")
const { findMessageById } = require("../dao/message.dao")
const { addReaction, removeReaction } = require("../dao/reaction.dao")
const ApiError = require("../utils/ApiError")

const validateReactionTarget = async ({serverId,channelId,messageId}) => {
    
    const  channel = await findChannelById(channelId,serverId)

    if(!channel) throw new ApiError(404,"Channel not found")

    if(channel.type !== "TEXT") throw new ApiError(400,"Reactions are only available in text channels")

    const message = await findMessageById(
        messageId,channelId
    )

    if(!message) throw new ApiError(404,"Message not  found")

    if(message.deletedAt){
            throw new  ApiError(400,"Cannot react  to a  deleted message")
        }

    return message

}

const addMessageReaction = async ({
    serverId,
    channelId,
    messageId,
    userId,
    emoji
}) => {
    
    await validateReactionTarget({
        serverId,channelId,messageId
    })

    const result = await addReaction({
        messageId,userId,emoji
    })

    return  {
        messageId,
        userId,
        emoji,
        added:result.count>0
    }
}

const removeMessageReaction = async ({
    serverId,channelId,messageId,userId,emoji
}) => {
    
    await validateReactionTarget({
        serverId,channelId,messageId
    })

    const result  = await removeReaction({
        messageId,userId,emoji
    })
     return {
        messageId,
        userId,
        emoji,
        removed: result.count > 0
    };
}

module.exports = {
    addMessageReaction,
    removeMessageReaction
}