const ApiError = require("../utils/ApiError");
const { verifyAccessToken } = require("../utils/token");



const authMiddleware = async (req,res,next) => {
    
    const  authHeader = req.headers.authorization;

    if(!authHeader || !authHeader.startsWith("Bearer ")){
        return next (new ApiError(401,"Access token required"))
    }

    const token = authHeader.split(" ")[1]

    try {
        const payload = verifyAccessToken(token)
        req.user  = {
            id:payload.sub,
            username:payload.username
        }
        next()
    } catch (error) {
        if(error.name === "TokenExpiredError"){
            return next(new ApiError(401,"Access token expired"))
        }
        return next(new ApiError(401,"Invalid  access  token"))
    }
}


module.exports = authMiddleware