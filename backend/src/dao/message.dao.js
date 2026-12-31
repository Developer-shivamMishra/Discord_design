
const { prisma } = require("../config/db");

const authorFields = {
    select: { id: true, username: true, avatarUrl: true }
}

const messageFields= {
    id:true,
    content:true,
    channelId:true,
    conversationId:true,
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
            conversationId:true,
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

const createConversationMessage = async ({conversationId,authorId,content,replyToId}) => {
   
    return prisma.$transaction(async (tx) => {
        
        const conversation = await tx.conversation.update({
            where:{
                id:conversationId,
                members:{
                    some:{
                        userId:authorId
                    }
                }
            },
            data:{
                updatedAt:new Date()
            },
            select:{
                members:{
                    select:{
                        userId:true
                    }
                }
            }
        })

        const message = await tx.message.create({
            data:{
                content,
                conversation:{
                    connect:{
                        id:conversationId
                    }
                },

                author:{
                    connect:{
                        id:authorId
                    }
                },

                replyTo:replyToId?{
                    connect:{
                        id:replyToId,
                        conversationId,
                        deletedAt:null
                    }
                }:undefined
            },
            select:messageFields
        })
        return {
            message,
            memberIds :conversation.members.map(
                member => member.userId
            )
        }
    })
}

const findConversationCursor = async (messageId,conversationId,userId) => {
    
    return prisma.message.findUnique({
        where:{
            id:messageId,
            conversationId,
            conversation:{
                members:{
                    some:{userId}
                }
            }
        },
        select:{id:true,createdAt:true}
    })
}

const  findConversationMessages = async ({
    conversationId,userId,limit,cursorMessage
}) => {
    
    const where = {
        conversationId,deletedAt:null,conversation:{
            members:{
                some:{userId}
            }
        }
    }

    if (cursorMessage) {
        where.OR = [
            {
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
    }


    return prisma.message.findMany({
        where,
        orderBy:[
            {createdAt:"desc"},
            {id: "desc"}
        ],
        take:limit+1,
        select:messageFields
    })
}
module.exports = {
    createMessage,
    messageFields,
    findMessageCursor,
    findChannelMessages,
    findMessageById,
    updateMessage,
    softDeleteMessage,
    createConversationMessage,
    findConversationCursor,
    findConversationMessages
};
