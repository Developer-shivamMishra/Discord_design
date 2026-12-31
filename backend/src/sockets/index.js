const {Server} = require("socket.io");
const socketAuthMiddleware = require("../middlewares/socketAuth.middleware");
const registerChannelEvents = require("./channel.socket");
const registerTypingEvents = require("./typing.socket");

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
        socket.join(userRoom)

        console.log(`${user.username}  joined ${userRoom}`);
        
        console.log("Socket connected:",socket.id);
        console.log("Authenticated user:",user.username);
        console.log("User ID:",user.id);
        
        const stopTyping  = registerTypingEvents(socket)
        registerChannelEvents(socket,stopTyping)

        socket.on("disconnect",(reason)=>{
            console.log("Socket disconnected",socket.id,reason);
            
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