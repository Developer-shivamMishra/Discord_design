
const { createServer, findServersByUserId, findServerById, updateServerById, deleteServerById, removeServerMember, findServerMemebers, findServerSidebar } = require("../dao/server.dao");
const ApiError = require("../utils/ApiError");

const  createNewServer =   async ({name,userId}) => {
    
    const  server = await createServer({
        name,
        ownerId:userId
    })

    return server;
}

const getMyServers = async (userId) => {
    const servers = await  findServersByUserId(userId)
     return servers.map((server)=>({

        id:server.id,
        name:server.name,
        ownerId:server.ownerId,
        memberCount:server._count.members,
        isOwner:server.ownerId === userId
        }))
}

const getServerDetails = async (serverId,userId) => {
    const server = await findServerById(serverId,userId)

    if(!server)throw new ApiError(404,"server not found")

        return {
            id:server.id,
            name:server.name,
            ownerId:server.ownerId,
            owner:server.owner,
            memberCount:server._count.members,
            isOwner:server.ownerId ===userId
        }
}

const updateServer =async (serverId,userId,name) => {
    const  server = await findServerById(serverId,userId)

    if(!server) throw  new ApiError(404,"Server  not found");

    if(server.ownerId !==userId)throw  new ApiError(403,"Only the  server owner  can update this server")

    try {
        const updateServer  = await updateServerById(
            serverId,
            userId,
            name
        )
        return  updateServer
    } catch (error) {
        if (error.code === "P2025") {
            throw new ApiError(404, "Server not found or ownership changed");
        }

        throw error;
    }
}

const deleteServer =async (serverId,userId) => {
    const server = await findServerById(serverId,userId)
    
    if (!server) {
        throw new ApiError(404, "Server not found");
    }

    if (server.ownerId !== userId) {
        throw new ApiError(403, "Only the server owner can delete this server");
    }

    try {
        return await deleteServerById(serverId, userId);

    } catch (error) {
        if (error.code === "P2025") {
            throw new ApiError(404, "Server not found or ownership changed");
        }

        throw error;
    }
}

const  getServerMember = async (serverId,userId) => {
    const server = await findServerById(serverId,userId)
     if (!server) {
    throw new ApiError(404, "Server not found");
  }

  const members = await findServerMemebers(serverId)

  return  members.map((member)=>({
    id:member.user.id,
    username:member.user.username,
    avatarUrl :member.user.avatarUrl,
    joinedAt:member.joinedAt,
    isOwner:member.user.id=== server.ownerId
  }))
}

const  leaveServer = async (serverId,userId) => {
    const  server=await findServerById(serverId,userId)
    if(!server) throw new ApiError(404,"server not found")

    if(server.ownerId === userId)  throw  new ApiError(400,"Server owner cannot leave")
    
    await removeServerMember(serverId,userId)
}

const getServerSidebar = async (serverId) => {
    
    const server = await findServerSidebar(serverId)
     if (!server) {
        throw new ApiError(404, "Server not found");
    }

    return {
        id: server.id,
        name: server.name,
        ownerId: server.ownerId,

        uncategorizedChannels: server.channels,

        categories: server.categories
    };
}
module.exports  = {createNewServer,getMyServers,getServerDetails,updateServer,deleteServer,getServerMember,leaveServer,getServerSidebar

}