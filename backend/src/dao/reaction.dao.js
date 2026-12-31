const { prisma } = require("../config/db")

const addReaction = async ({messageId,userId,emoji}) => {
 
    return prisma.messageReaction.createMany({
        data:[{
            messageId,
            userId,
            emoji
        }],
        skipDuplicates:true
    })
}

const removeReaction=async ({messageId,userId,emoji}) => {
    return prisma.messageReaction.deleteMany({
        where:{
            messageId,
            userId,
            emoji
        }
    })
}

const findReaction = async ({messageId,userId,emoji}) => {
    return prisma.messageReaction.findUnique({
        where:{
            messageId_userId_emoji:{
                messageId,userId,emoji
            }
        }
    })
}

const getReactionCounts = async (messageIds) => {
    return prisma.messageReaction.groupBy({
        by:["messageId","emoji"],
        where:{
            messageId:{in:messageIds}
        },
        _count:{_all:true}
    })
}

module.exports = {
    addReaction,
    removeReaction,
    findReaction,
    getReactionCounts
}