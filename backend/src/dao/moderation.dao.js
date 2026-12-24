const { prisma } = require("../config/db")

const createServerBan = ({serverId,userId,bannedById,reason=null})=>{

    return  prisma.serverBan.create({
        data:{serverId,userId,bannedById,reason}
    })
}

const findServerBan = ({serverId,userId})=>{
    return prisma.serverBan.findUnique({
        where:{
            serverId_userId : {serverId,userId}
        }
    })
}

const findBansByServerId = (serverId)=>{
    return prisma.serverBan.findMany({
        where:{serverId},
        select:{
            reason:true,
            createdAt:true,
            user:{
                select:{id:true,username:true,avatarUrl:true}
            },
            bannedBy:{
                select:{id:true,username:true}
            }
        },
        orderBy:{createdAt:"desc"}
    })
}

const removeServerBan = (serverId,userId)=>{
    return prisma.serverBan.delete({
        where:{
            serverId_userId:{serverId,userId}
        }
    })
}

module.exports = {
  createServerBan,
  findServerBan,
  findBansByServerId,
  removeServerBan,
};