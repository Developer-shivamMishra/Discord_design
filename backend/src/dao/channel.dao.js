const { prisma } = require("../config/db")

const createChannel= async ({serverId,categoryId,name,type,topic}) => {
    return prisma.$transaction(async (tx) => {
        const lastChannel = await tx.channel.findFirst({
            where:{serverId,categoryId},
            orderBy:{position:"desc"},
            select:{position:true}
        })

        const position = lastChannel ? lastChannel.position+1 : 0;

        return tx.channel.create({
            data:{
                serverId,
                categoryId,
                name,
                type,
                topic,position
            }
        })
    })
}

const findChannelsByServerId = async (serverId) => {
    return  prisma.channel.findMany({
        where:{serverId,isPrivate:false},
        select:{
            id:true,
            name:true,
            type:true,
            topic:true,
            position:true,
            categoryId:true,
            createdAt:true,

            category:{
                select:{
                    id:true,
                    name:true,
                    position:true
                }
            }
        }
    })
}

const findChannelById = async (channelId, serverId) => {

    return prisma.channel.findUnique({
        where: {
            id: channelId,
            serverId,
            isPrivate: false
        },

        include: {
            category: {
                select: {
                    id: true,
                    name: true
                }
            }
        }
    });
};

const updateChannelById = async (
    channelId,
    serverId,
    data
) => {

    return prisma.channel.update({
        where: {
            id: channelId,
            serverId,
            isPrivate: false
        },

        data,

        include: {
            category: {
                select: {
                    id: true,
                    name: true
                }
            }
        }
    });
};

const deleteChannelById = async (
    channelId,
    serverId
) => {

    return prisma.channel.delete({
        where: {
            id: channelId,
            serverId,
            isPrivate: false
        }
    });
};

module.exports = {
    createChannel,
    findChannelsByServerId,
    findChannelById,
    updateChannelById,
    deleteChannelById
};