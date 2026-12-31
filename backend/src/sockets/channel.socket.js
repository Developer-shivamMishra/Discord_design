const { z } = require("zod");
const { PERMISSIONS } = require("../constants/permissions");
const { findMemberPermissions } = require("../dao/role.dao");
const { findChannelById } = require("../dao/channel.dao");



const joinChannelShcema = z.object({
    serverId:z.uuid("Invalid server ID"),
    channelId:z.uuid("Invalid channel ID")
})

const leaveChannelSchema= z.object({
    channelId:z.uuid("Invalid channel ID")
})


const canViewChannel =  (member,userId) => {
    
    if(member.server.ownerId === userId) return true
    
    const permissions = new Set();

    for(const defaultRole of member.server.roles){
        for(const permission of defaultRole.permissions){
            permissions.add(permission)
        }
    }

    for(const memberRole of member.roles){
        for(const  permission of memberRole.role.permissions){
            permissions.add(permission)
        }
    }

    return permissions.has(PERMISSIONS.VIEW_CHANNELS)
}

const registerChannelEvents = (socket,stopTying)=>{
    socket.on("channel:join",async (data) => {
        

        try {
            const result = joinChannelShcema.safeParse(data)

            if(!result.success){
                return socket.emit("channel:error",{
                    message:"Invalid server or channel ID"
                })
            }

            const  {serverId,channelId} =result.data
            const userId = socket.data.user.id;

            const member = await findMemberPermissions(
                serverId,userId
            )

            if(!member){
                return socket.emit("channel:error",{
                    message:"Server not  found"
                })
            }
            if(!canViewChannel(member,userId)){
                return socket.emit("channel:error",{
                    message:"Missing VIEW_CHANNELS permission"
                })
            }
           
            const channel = await findChannelById(channelId,serverId)
            if (!channel) {
                return socket.emit("channel:error", {
                    message: "Channel not found"
                });
            }

            if (channel.type !== "TEXT") {
                return socket.emit("channel:error", {
                    message: "Only text channels are supported"
                });
            }

            const roomName =`channel:${channelId}`;
            await socket.join(roomName)

            console.log(
                `${socket.data.user.username} joined ${roomName}`
            );

            socket.emit("channel:joined",{
                channelId,
                channelName:channel.name
            })

        } catch (error) {
             console.error("Channel join error:", error);

            socket.emit("channel:error", {
                message: "Failed to join channel"
            });
        }
    })
    
    socket.on("channel:leave", async (data) => {

    try {

        const result = leaveChannelSchema.safeParse(data);

        if (!result.success) {
            return socket.emit("channel:error", {
                message: "Invalid channel ID"
            });
        }

        const { channelId } = result.data;

        const roomName = `channel:${channelId}`;

        stopTying(channelId)

        await socket.leave(roomName);

        console.log(
            `${socket.data.user.username} left ${roomName}`
        );

        socket.emit("channel:left", {
            channelId
        });

    } catch (error) {

        console.error("Channel leave error:", error);

        socket.emit("channel:error", {
            message: "Failed to leave channel"
        });
    }
});
}


module.exports= registerChannelEvents