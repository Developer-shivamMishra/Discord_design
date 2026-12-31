const { emoji } = require("zod")
const { PERMISSIONS } = require("../constants/permissions")
const { findChannelById } = require("../dao/channel.dao")
const { createMessage, findMessageCursor, findChannelMessages, findMessageById, updateMessage, softDeleteMessage ,createConversationMessage,findConversationCursor,findConversationMessages } = require("../dao/message.dao")
const { getReactionCounts } = require("../dao/reaction.dao")
const {findConversationMember} = require("../dao/conversation.dao")
const { findMemberPermissions } = require("../dao/role.dao")
const ApiError = require("../utils/ApiError")

const withReplyPreview = (message) => {
    const parent = message.replyTo
    if (!parent) return message

    if (parent.deletedAt || parent.channelId !== message.channelId || parent.conversationId !== message.conversationId) {
        return { ...message, replyTo: null }
    }

    const { id, content, author } = parent
    return { ...message, replyTo: { id, content, author } }
}

const withReactionCounts = async (messages) => {
    if(messages.length ===0){
        return []
    }
    const messageIds = messages.map(message =>message.id)
    const reactionCounts= await getReactionCounts(messageIds)

    const reactionMap = new  Map()

    for(const reaction of reactionCounts){
        if(!reactionMap.has(reaction.messageId)){
            reactionMap.set(reaction.messageId,[])
        }

        reactionMap.get(reaction.messageId).push({
            emoji:reaction.emoji,
            count:reaction._count._all
        })
    }

    return messages.map(message =>({
        ...message,
        reactions:reactionMap.get(message.id) ||[]
    }))
}

const getMessage = async ({serverId,channelId,limit,cursor}) => {
    const channel = await findChannelById(channelId,serverId)
    if (!channel) {
        throw new ApiError(404, "Channel not found");
    }

    if (channel.type !== "TEXT") {
        throw new ApiError(
            400,
            "Messages are only available in text channels"
        );
    }

    let cursorMessage=null
    if(cursor){
        cursorMessage=await findMessageCursor(cursor,channelId);

        if(!cursorMessage) throw new ApiError(400,"Invalid message cursor")
    }

    const messages=await findChannelMessages({channelId,limit,cursorMessage})

    const hasMore = messages.length > limit

    const paginatedMessages = messages.slice(0,limit).map(withReplyPreview);

    const messageWithReactions=await withReactionCounts(paginatedMessages)
    const nextCursor = hasMore ? paginatedMessages[paginatedMessages.length -1].id: null

    return{ messages:messageWithReactions,nextCursor,hasMore}
}

const sendMessage = async ({serverId, channelId, userId, content, replyToId}) => {
    const channel = await findChannelById(channelId,serverId)

    if(!channel) throw new ApiError(404,"Channel not found")

    if(channel.type !== "TEXT") throw new ApiError(400,"Messages can only be sent in text channels")

    try {
        const message = await createMessage({
            channelId,
            authorId: userId,
            content,
            replyToId
        })
        return withReplyPreview(message)
    } catch (error) {
        if (replyToId && error.code === "P2025") {
            throw new ApiError(404, "Original message unavailable in this channel")
        }
        throw error
    }
}

const editMessage = async ({serverId,channelId,messageId,userId,content}) => {

    const channel  = await findChannelById(channelId,serverId)

      if (!channel) {
        throw new ApiError(404, "Channel not found");
    }

    if (channel.type !== "TEXT") {
        throw new ApiError(
            400,
            "Messages can only be edited in text channels"
        );
    }

    const message= await  findMessageById(messageId,channelId)

    if(!message) throw new ApiError(404,"Message not found")

    if(message.deletedAt) throw new ApiError(400,"Cannot edit a deleted message")

    if(message.authorId !== userId) throw  new ApiError(403,"You can only edit your own message")

    try {
        const updatedMessage= await updateMessage(
            messageId,
            channelId,
            userId,
            content
        )
        return withReplyPreview(updatedMessage)
    } catch (error) {
         if (error.code === "P2025") {
            throw new ApiError(
                404,
                "Message is no longer available for editing"
            );
        }

        throw error;
    }
}

const deleteMessage= async ({
    serverId,
    channelId,
    messageId,
    userId
}) => {

    const member = await findMemberPermissions(serverId,userId)

    if(!member) throw  new ApiError(404,"Server not found")

    const channel = await findChannelById(channelId,serverId)

    if(!channel)  throw new ApiError(404,"Channel not found")

     if (channel.type !== "TEXT") {
        throw new ApiError(
            400,
            "Messages can only be deleted in text channels"
        );
    }

    const message = await findMessageById(messageId, channelId);

    if (!message) {
        throw new ApiError(404, "Message not found");
    }

    if (message.deletedAt) {
        throw new ApiError(400, "Message already deleted");
    }

    const isAuthor = message.authorId === userId

    const isOwner = member.server.ownerId === userId

    const permissions = new  Set();

    for(const  defaultRole  of member.server.roles){
        for(const permission of defaultRole.permissions){
            permissions.add(permission)
        }
    }
    for (const memberRole of member.roles) {
        for (const permission of memberRole.role.permissions) {
            permissions.add(permission);
        }
    }

    const canManageMessages= permissions.has(
        PERMISSIONS.MANAGE_MESSAGES
    )

    if(!isAuthor && !isOwner && !canManageMessages) {
        throw new ApiError(403,"You do not have permission to delete this message")
    }

    try {
        const  deleteMessage  = await softDeleteMessage(
            messageId,
            channelId
        )
        return deleteMessage
    } catch (error) {
         if (error.code === "P2025") {
            throw new ApiError(
                404,
                "Message is no longer available for deletion"
            );
        }

        throw error;
    }
}

const sendConversationMessage = async ({
    conversationId,userId,content,replyToId
}) => {
    
    const  member =await findConversationMember(conversationId,userId)

    if(!member)  throw new ApiError(404,"Conversation not found")
    
    try {
        const  {message,memberIds}  = await createConversationMessage({
            conversationId,authorId:userId,content,replyToId
        })

        return{
            message:withReplyPreview(message),
            memberIds
        }
    } catch (error) {
        if (error.code === "P2025") {
            throw new ApiError(
                404,
                "Conversation or original message unavailable"
            )
        }

        throw error
    }
}


const  getConversationMessages = async ({
    conversationId,userId,limit,cursor
}) => {
    
    const member = await findConversationMember(
        conversationId,userId
    )
    if (!member) {
        throw new ApiError(404, "Conversation not found")
    }

    let cursorMessage = null
    
    if(cursor){
        cursorMessage = await findConversationCursor(
            cursor,conversationId,userId
        )

        if(!cursorMessage){
            throw new ApiError(400,"Invalid message cursor")
        }
    }

    const messages = await findConversationMessages({
        conversationId,userId,limit,cursorMessage
    })

    const hasMore= messages.length > limit

    const paginatedMessages= messages
        .slice(0,limit)
        .map(withReplyPreview)

    
    const messagesWithReactinos = await withReactionCounts(
        paginatedMessages
    )

    const nextCursor =  hasMore?paginatedMessages[paginatedMessages.length -1].id : null

    return {
        messages:messagesWithReactinos,
        nextCursor,
        hasMore
    }


}
module.exports= {getMessage,sendMessage,editMessage,deleteMessage,sendConversationMessage,getConversationMessages}
