const { createInvite, findInvitesByServerId, findInviteByCode, revokeInviteByCode, findServerMemer, findServerMember, addMemberWithInvite } = require("../dao/invite.dao");
const { findServerById } = require("../dao/server.dao")
const { findServerBan } = require("../dao/moderation.dao");;
const ApiError = require("../utils/ApiError");
const crypto = require("node:crypto");



const createServerInvite = async ({serverId,userId,maxUses,expiresInHours}) => {
    
    const server = await findServerById(serverId,userId);

    if(!server) throw new  ApiError(404,"Server  not  found")
      
    if (server.ownerId !== userId) {
        throw new ApiError(403, "Only the server owner can create invites");
    }

    const  expiresAt =expiresInHours ? new Date(Date.now()  + expiresInHours *60*60*1000) : null

    for(let attempt = 0; attempt <3; attempt++){
        const code = crypto.randomBytes(8).toString('base64url')

        try {
            const invite= await createInvite({
                code,
                serverId,
                createdById  : userId,
                maxUses: maxUses ??null,
                expiresAt
            })

            return invite
        } catch (error) {
            if (error.code !== "P2002") {
                throw error;
            }
        }
    }

    throw new ApiError(500,"Falied  to generate unique inivte code")

}

const getInviteStatus = (invite) => {
    if(invite.revokedAt){
        return "REVOKED"
    }

    if(invite.expiresAt && invite.expiresAt <= new Date()){
        return "EXPIRED"
    }


    if(invite.maxUses !== null && invite.uses >= invite.maxUses){
        return "EXHAUSTED"
    }

    return  "ACTIVE"
}

const getServerInvite = async (serverId,userId) => {
    const  server = await findServerById(serverId,userId)
 if (!server) {
        throw new ApiError(404, "Server not found");
    }

    if (server.ownerId !== userId) {
        throw new ApiError(
            403,
            "Only the server owner can view invitations"
        );
    }

    const invites= await  findInvitesByServerId(serverId)

    return invites.map((invite)=>({
        ...invite,
        status:getInviteStatus(invite),

        remainingUses:invite.maxUses ===null ? null : Math.max(0,invite.maxUses - invite.uses)

    }))

}

const previewInvite = async (code) => {
    const invite = await findInviteByCode(code)

    if(!invite) throw new ApiError(404,"Invalid invitation")

    const status= getInviteStatus(invite)

    if(status !== "ACTIVE") throw new ApiError(410,"the invitation is no longer available")

        return {
            code:invite.code,
            expiresAt:invite.expiresAt,

            servers:{
                id:invite.server.id,
                name:invite.server.name,
                memberCount:invite.server._count.members
            }
        }

}

const revokeInvite = async (code,userId) => {
    const invite= await findInviteByCode(code)

    if (!invite) {
        throw new ApiError(404, "Invitation not found");
    }

    if (invite.server.ownerId !== userId) {
        throw new ApiError(
            403,
            "Only the server owner can revoke invitations"
        );
    }

    if (invite.revokedAt) {
        throw new ApiError(409, "Invitation already revoked");
    }

    const result = await revokeInviteByCode(code,userId)

    if(result.count ===  0) throw new ApiError(409,"Invatitation cound not be revoked")
}

const joinServerByInvite = async (code,userId) => {
    const invite =await findInviteByCode(code)

    if(!invite) throw new ApiError(404,"Invlid invitation")

    if (getInviteStatus(invite) !== "ACTIVE") {
    throw new ApiError(410, "This invitation is no longer available");  
  }

  const banned = await  findServerBan({serverId:invite.server.id,userId})
  if(banned) throw new ApiError (403,"you are banned from this server")
    
  const existingMember = await findServerMember(invite.server.id,userId)
    if (existingMember) {
    throw new ApiError(409, "You are already a member of this server");
  }

  const [,memeber]  =await addMemberWithInvite(
    invite.id,
    invite.server.id,
    userId
  )

  return {serverId:invite.server.id,
    serverName : invite.server.name,
    joinedAt:memeber.joinedAt
  }
}

module.exports =  {
    createServerInvite,
    getServerInvite,
    previewInvite,
    revokeInvite,
    getInviteStatus,
    joinServerByInvite
}