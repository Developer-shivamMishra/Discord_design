const {verifyAccessToken} = require("../utils/token")

const socketAuthMiddleware = (socket,next)=>{

    const authToken = socket.handshake.auth?.token;

    const authHeader = socket.handshake.headers.authorization;

    const token = authToken || (authHeader?.startsWith("Bearer ")
                        ? authHeader.slice(7) : null);

    
    
    if(!token) return next(new Error("Acess token required"))

        try {
            const payload = verifyAccessToken(token)

            socket.data.user = {
                id:payload.sub,
                username:payload.username
            };
            next()
        } catch (error) {
               if (error.name === "TokenExpiredError") {
            return next(new Error("Access token expired"));
        }

        return next(new Error("Invalid access token"));
        }
}

module.exports = socketAuthMiddleware