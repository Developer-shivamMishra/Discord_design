const { findPresenceRecipients } = require("../dao/presence.dao")

const getUserConnectionCount = (io,userId)=>{

    const userRoom =`user:${userId}`

    const sockets= io.sockets.adapter.rooms.get(userRoom)

    return sockets?.size ?? 0
}

const  isUserOnline = (io,userId)=>{

    return getUserConnectionCount(io,userId)>0
}



const broadcastPresence = async (io,userId) => {

    try {
        const recipients=await findPresenceRecipients(userId)

        if(recipients.length === 0) return

        const rooms = recipients.map(
            recipient => `user:${recipient.id}`
        )

        const status = isUserOnline(io,userId)?"ONLINE" : "OFFLINE"

        io.to(rooms).emit("presence:update",{
            userId,status
        })
    } catch (error) {
        console.error("Presence broadcast error:", error);

    }
}
module.exports = {
    getUserConnectionCount,
    isUserOnline,
    broadcastPresence
}
