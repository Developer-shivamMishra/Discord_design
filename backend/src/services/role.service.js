const { findServerMember } = require("../dao/invite.dao");
const { createRole, findRolesByServerId, findRoleById, deleteRoleById, assignRoleToMember, removeRoleFromMember } = require("../dao/role.dao");
const ApiError = require("../utils/ApiError");

const createServerRole = async (serverId,{name,permissions}) => {
    
    try {
        const  uniquePermissions= [...new Set(permissions)]

        return await createRole({serverId,name,permissions:uniquePermissions})

    } catch (error) {
        if (error.code === "P2002") {
      throw new ApiError(409, "A role with this name already exists in this server");
    }
    throw error;
    }
}


const listServerRole = async (serverId) => {
    return  findRolesByServerId(serverId)
}

const deleteServerRole = async (serverId,roleId) => {
    const role  = await findRoleById(roleId,serverId)

    if(!role) throw new ApiError(404,"Role not found")
    
    if(role.isDefault) throw  new ApiError(400,"Cannot delete the default server role")
    
    await deleteRoleById(roleId)
}

const assignRole = async (serverId,targetUserId,roleId) => {
    const role = await findRoleById(serverId,roleId)

   if (!role) {
    throw new ApiError(404, "Role not found in this server");
  } 
  
  const member  = await findServerMember(serverId,targetUserId)

  if(!member) throw  new ApiError(404,"User is not a member of this  server")

    try {
        return  await assignRoleToMember({serverId,userId:targetUserId,roleId})
    } catch (error) {
         if (error.code === "P2002") {
      throw new ApiError(409, "Member already has this role");
    }
    throw error;
    }
}


const removeRole = async (serverId,targetUserId,roleId) => {
    try {
        await removeRoleFromMember({serverId,userId:targetUserId,roleId})
    } catch (error) {
          if (error.code === "P2025") {
      throw new ApiError(404, "Member does not have this role");
    }
    throw error;
    }
}

module.exports= {
    createServerRole,
    listServerRole,
    deleteServerRole,
    assignRole,
    removeRole
}