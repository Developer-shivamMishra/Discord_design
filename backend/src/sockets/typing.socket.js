const { z } = require("zod");


const typingSchema = z.object({
    channelId:z.uuid("Invalid channel ID")
})


const  registerTypingEvents= (socket)=>{
    const typingTimers =  new Map();

    const stopTyping = (channelId)=>{
        if(!typingTimers.has(channelId)){
            return
        }

        clearTimeout(typingTimers.get(channelId))

        typingTimers.delete(channelId)

        const roomName= `channel:${channelId}`

        socket.to(roomName).emit("typing:stopped",{
            channelId,
            userId:socket.data.user.id,
            username:socket.data.user.username
        })
    }

    socket.on("typing:start",(data)=>{

        const result = typingSchema.safeParse(data)

        if(!result.success){
            return socket.emit("typing:error",{
                message:"Invalid channel ID"
            })
        }

        const {channelId} = result.data

        const roomName= `channel:${channelId}`

        if(!socket.rooms.has(roomName)){
            return socket.emit("typing:error", {
                message: "Join the channel first"
            });
        }

        if (!typingTimers.has(channelId)) {

            socket.to(roomName).emit("typing:started", {
                channelId,
                userId: socket.data.user.id,
                username: socket.data.user.username
            });
        }

        clearTimeout(typingTimers.get(channelId))

        const timer = setTimeout(() => {
            stopTyping(channelId)
        }, 3000);

        typingTimers.set(channelId,timer)
    })

    socket.on("typing:stop",(data)=>{

        const result = typingSchema.safeParse(data)

        if(!result.success){
             return socket.emit("typing:error", {
                message: "Invalid channel ID"
            });
        }

        stopTyping(result.data.channelId)
    })
    socket.on("disconnecting",()=>{
        for(const channelId of typingTimers.keys()){
            stopTyping(channelId)
        }
    })
    return  stopTyping
}


module.exports =registerTypingEvents