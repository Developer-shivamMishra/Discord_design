const { findServerMember } = require("../dao/invite.dao")
const { findServerBan, createServerBan, removeServerBan, findBansByServerId } = require("../dao/moderation.dao")
const { findServerById, removeServerMember, findServerMemeber} = require("../dao/server.dao")
const ApiError = require("../utils/ApiError")

const kickMember = async ({serverId,actorUserId,targetUserId}) => {
    
    if(actorUserId === targetUserId) throw new ApiError(400,"You cannot kick yourself")

    const server = await findServerById(serverId,actorUserId)
    if(!server) throw  new ApiError(404,"server not found")

    if(server.ownerId === targetUserId) throw new ApiError (403,"cannot kick server owner")
    
    const targetMember = await findServerMember(serverId,targetUserId)
    if(!targetMember){
        throw new ApiError(404, "Target user is not a member of this server");
    }
    await removeServerMember(serverId,targetUserId)
    
}

const banMember = async ({serverId,actorUserId,targetUserId,reason}) => {
     if (actorUserId === targetUserId) {
    throw new ApiError(400, "You cannot ban yourself");
  }

  const server = await findServerById(serverId, actorUserId);
  if (!server) {
    throw new ApiError(404, "Server not found");
  }

  if (server.ownerId === targetUserId) {
    throw new ApiError(403, "Cannot ban the server owner");
  }

  const existingBan = await findServerBan({serverId,userId:targetUserId})
  if (existingBan) {
    throw new ApiError(409, "User is already banned from this server");
  }

  await createServerBan({
    serverId,
    userId:targetUserId,
    bannedById:actorUserId,
    reason : reason || null
  })

  const targetMember = await findServerMember(serverId,targetUserId)
   if (targetMember) {
    await removeServerMember(serverId, targetUserId);
  }

}


const unbanMember = async (serverId,targetUserId) => {
    try {
        await removeServerBan(serverId,targetUserId)
    } catch (error) {
        if (error.code === "P2025") {
      throw new ApiError(404, "User is not banned from this server");
    }
    throw error;
    }
}

const  listServerBans =async (serverId) => {
    return findBansByServerId(serverId)
}


module.exports = {
  kickMember,
  banMember,
  unbanMember,
  listServerBans,
};
