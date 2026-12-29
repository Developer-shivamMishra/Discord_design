const { prisma } = require("../config/db");

const authorFields = {
    select: { id: true, username: true, avatarUrl: true }
}

const messageFields= {
    id:true,
    content:true,
    channelId:true,
    authorId:true,
    createdAt:true,
    updatedAt:true,
    editedAt:true,
    deletedAt:true,

    author: authorFields,
    replyToId: true,
    replyTo: {
        select: {
            id: true,
            channelId: true,
            content: true,
            deletedAt: true,
            author: authorFields
        }
    }
}

const createMessage = async ({channelId, authorId, content, replyToId}) => {
    return prisma.message.create({
        data: {
            content,
            channel: { connect: { id: channelId } },
            author: { connect: { id: authorId } },
            replyTo: replyToId ? {
                connect: { id: replyToId, channelId, deletedAt: null }
            } : undefined
        },
        select: messageFields
    })
}

const findMessageCursor=async (messageId,channelId) => {
    return prisma.message.findUnique({
        where:{id:messageId,channelId},
        select:{id:true,createdAt:true}
    })
}

const findChannelMessages = async ({channelId,limit,cursorMessage}) => {
    const where ={
        channelId,deletedAt:null
    }
    if(cursorMessage){
        where.OR = [{
            createdAt:{
                lt:cursorMessage.createdAt
            }
        },

        {
            createdAt:cursorMessage.createdAt,
            id:{
                lt:cursorMessage.id
            }
        }
    ]
    };

    return prisma.message.findMany({
        where,
        orderBy:[
            {createdAt:"desc"},
            {
                id:"desc"
            }
        ],
        take:limit+1,
        select:messageFields
    })
}

const findMessageById = async (messageId,channelId) => {
    return prisma.message.findUnique({
        where:{id:messageId,channelId},
        select:{
            id:true,
            authorId:true,
            channelId:true,
            content:true,
            deletedAt:true
        }
    })
}

const updateMessage  = async (messageId,channelId,authorId,content) => {
    return prisma.message.update({
        where:{
            id:messageId,
            channelId,
            authorId,
            deletedAt:null
        },
        data:{
            content,
            editedAt:new Date()
        },
        select:messageFields
    })
}

const softDeleteMessage = async (messageId,channelId) => {
    return prisma.message.update({
        where:{
            id:messageId,
            channelId,
            deletedAt:null
        },
        data:{
            deletedAt:new Date()
        },
        select:{
            id:true,
            channelId:true,
            deletedAt:true
        }
    })
}
module.exports = {
    createMessage,
    messageFields,
    findMessageCursor,
    findChannelMessages,
    findMessageById,
    updateMessage,
    softDeleteMessage
};
