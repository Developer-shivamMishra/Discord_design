const { prisma } = require("../config/db");

const conversationFields = {
    id: true,
    type: true,
    name: true,
    createdAt: true,
    updatedAt: true,

    members: {
        select: {
            userId: true,
            joinedAt: true,

            user: {
                select: {
                    id: true,
                    username: true,
                    avatarUrl: true
                }
            }
        }
    }
};

const findDirectConversation =async (directKey) => {
    return prisma.conversation.findUnique({
        where:{directKey},
        select:conversationFields
    })
} 

const createDirectConversation= async (directKey,userId,targetUserId) => {
    
    return prisma.conversation.create({
        data:{
            type:"DIRECT",
            directKey,

            members:{
                create:[
                    {userId},
                    {userId:targetUserId}
                ]
            }
        },
        select:conversationFields
    })
}

const  findUserConversations = async (userId) => {
    
    return prisma.conversation.findMany({
        where:{
            members:{
                some:{
                    userId
                }
            }
        },
        select:conversationFields,
        
        orderBy:{updatedAt:"desc"}
    })
}

const findConversationMember=async (conversationId,userId) => {
    
    return prisma.conversationMember.findUnique({
        where:{
            conversationId_userId:{
                conversationId,userId
            }
        },
        select:{
            conversationId:true,
            userId:true,
            joinedAt:true
        }
    })
}

module.exports = {
    findDirectConversation,
    createDirectConversation,
    findUserConversations,
    findConversationMember
};