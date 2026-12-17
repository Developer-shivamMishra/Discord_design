const jwt= require("jsonwebtoken")
const crypto = require("node:crypto");
const generateAccessToken= (user)=>{

    const token = jwt.sign(
        {sub:user.id,username:user.username},
        process.env.JWT_ACCESS_SECRET,
        {
            expiresIn:process.env.JWT_ACCESS_EXPIRES_IN || "15m"
        }
    )
    return token
}
const hashToken = (token) => {
  return crypto.createHash("sha256").update(token).digest("hex");
};
const generateRefreshToken= (userId,sessionId)=>{
    const token = jwt.sign(
        {sub:userId,sid:sessionId,jti:crypto.randomUUID()},
        process.env.JWT_REFRESH_SECRET,
        {
            expiresIn:process.env.JWT_REFRESH_EXPIRES_IN || "7d"
        }
    )
    return token
}

const  verifyAccessToken = (token)=>{
    return jwt.verify(token,process.env.JWT_ACCESS_SECRET)
}

const verifyRefreshToken = (token)=>{
    return jwt.verify(token,process.env.JWT_REFRESH_SECRET)
}

const REFRESH_COOKIE_NAME = "refreshToken"

const refreshTokenCookieOptions = {
    httpOnly:true,
    secure:process.env.NODE_ENV === "production",
    sameSite:process.env.NODE_ENV === "production" ? "none" : "lax",
    path:"/api/auth",
    maxAge  :7*24*60*60*1000 //7 days
}


module.exports = {
    generateAccessToken,
    generateRefreshToken,
    verifyAccessToken,
    verifyRefreshToken,
    REFRESH_COOKIE_NAME,
    refreshTokenCookieOptions,
    hashToken
}