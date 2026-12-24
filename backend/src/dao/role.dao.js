const { prisma } = require("../config/db")

const createRole = ({serverId,name,permissions,isDefault = false})=>{
    return prisma.serverRole.create({
        data:{serverId,name,permissions,isDefault}
    })
}

const findRolesByServerId = (serverId)=>{
    return prisma.serverRole.findMany({
        where:{serverId},
        orderBy:{createdAt:"asc"}
    })
}

const findRoleById = (roleId,serverId)=>{
    return prisma.serverRole.findFirst({
        where:{id:roleId,serverId}
    })
}

const deleteRoleById = (roleId)=>{
    return  prisma.serverRole.delete({
        where:{id:roleId}
    })
}

const assignRoleToMember = ({serverId,userId,roleId})=>{
    return prisma.serverMemberRole.create({

        data:{
            serverId,roleId,userId
        }
    })
}

const removeRoleFromMember = ({serverId,userId,roleId
})=>{
    return prisma.serverMemberRole.delete({
        where:{
            serverId_userId_roleId:{serverId,userId,roleId}
        }
    })
}

const  findMemberPermissions = (serverId,userId)=>{
    return prisma.serverMember.findUnique({
        where:{
            serverId_userId:{serverId,userId}
        },select:{
            server:{
                select:{
                    ownerId:true,
                    roles:{
                        where:{isDefault:true},
                        select:{permissions:true}
                    }
                }
            },
            roles:{
                select:{
                    role:{
                        select:{permissions:true}
                    }
                }
            }
        }
    })
}


module.exports  = {
    createRole,
    findRolesByServerId,
    findRoleById,deleteRoleById,
    assignRoleToMember,
    removeRoleFromMember,
    findMemberPermissions
}