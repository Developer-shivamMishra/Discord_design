const { prisma } = require("../config/db")


const createInvite=async ({code,serverId,createdById,maxUses,expiresAt}) => {
    return  await prisma.serverInvite.create({
        data:{code,serverId,createdById,maxUses,expiresAt},
        select:{id:true,serverId:true,code:true,createdById:true,uses:true,maxUses:true,expiresAt:true,createdAt:true}
    
    
    })
}

const findInvitesByServerId = async (serverId) => {
    return prisma.serverInvite.findMany({
        where:{
            serverId
        },
        select:{
            id:true,
            code:true,
            maxUses:true,
            uses:true,
            expiresAt:true,
            revokedAt:true,
            createdAt:true,
             createdBy:{
                select:{
                    id:true,
                    username:true,
                    avatarUrl:true
                }
             }
        },
        orderBy:{
            createdAt:"desc"
        }
       
    })
}

const findInviteByCode = async (code) => {
    return prisma.serverInvite.findUnique({
        where:{code},
        select:{
            id:true,
            code:true,
            maxUses:true,
            uses:true,
            expiresAt:true,
            revokedAt:true,
            createdAt:true,
            server:{
                select:{
                    id:true,
                    name:true,
                    ownerId:true,

                    _count:{
                        select:{
                            members:true
                        }
                    }
                }
            }
        }
    })
}

const revokeInviteByCode=async (code,userId) => {
    return prisma.serverInvite.updateMany({
        where:{
            code,
            revokedAt:null,
            server:{
                ownerId:userId
            }
        },
        data:{
            revokedAt:new Date()
        }
    })
}

const findServerMember = (serverId,userId)=>{
    return prisma.serverMember.findUnique({
        where:{
            serverId_userId:{serverId,userId}
        }
    })
}

const  addMemberWithInvite = (inviteId,serverId,userId)=>{
return prisma.$transaction([
    prisma.serverInvite.update({
        where:{id:inviteId},
        data:{uses:{increment:1}}
    }),
    prisma.serverMember.create({
        data:{serverId,userId}
    })
])
}
module.exports ={
    createInvite,findInviteByCode,findInvitesByServerId,revokeInviteByCode,findServerMember,addMemberWithInvite
}