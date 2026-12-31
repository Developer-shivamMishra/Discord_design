const {Server} = require("socket.io");
const socketAuthMiddleware = require("../middlewares/socketAuth.middleware");
const registerChannelEvents = require("./channel.socket");
const registerTypingEvents = require("./typing.socket");
const { isUserOnline,getUserConnectionCount,  broadcastPresence } = require("./presence.socket");

let io;

const initializeSocket=(httpServer)=>{
    io  = new Server(httpServer,{
        cors:{
            origin:process.env.CLIENT_URL || "http://localhost:5173",
            credentials:true
        }
    })

    io.use(socketAuthMiddleware)

    io.on("connection",(socket)=>{
        const user = socket.data.user;

        const userRoom= `user:${user.id}`

        const wasOnline = isUserOnline(io,user.id)

        socket.join(userRoom)

        const connectionCount = getUserConnectionCount(io,user.id)

        console.log(`${user.username} active connectiions: ${connectionCount}`);


        if(!wasOnline){
            console.log(`${user.username} is now ONLINE`);

            broadcastPresence(io,user.id)

        }

        console.log(`${user.username}  joined ${userRoom}`);

        console.log("Socket connected:",socket.id);
        console.log("Authenticated user:",user.username);
        console.log("User ID:",user.id);

        const stopTyping  = registerTypingEvents(socket)
        registerChannelEvents(socket,stopTyping)
//         socket.onAny((event, ...args) => {
//     console.log("Event received:", event)
//     console.log("Arguments:", args)
// })

        socket.on("ping:test",(data,callback)=>{

            if(typeof  callback!==  "function"){
                return
            }

            callback({
                success:true,
                message:"Server reacieved your event",
                username:socket.data.user.username,
                data
        })
        })
        socket.on("disconnect",(reason)=>{
            console.log("Socket disconnected",socket.id,reason);

            const  remainingConnections= getUserConnectionCount(io,user.id)

            console.log(`${user.username} active connections: ${remainingConnections}`);

             if (remainingConnections === 0) {
                console.log(`${user.username} is now OFFLINE`)
                 broadcastPresence(io,user.id)
            }


        })

    })
    return io;
}

const getIO = ()=>{
    if(!io){
        throw new Error("Socket.IO is not initialized")
    }

    return io;
}


module.exports = {
    initializeSocket,
    getIO
}
