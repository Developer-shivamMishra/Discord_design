const { createSession } = require("../dao/session.dao")
const { findUserByEmail, findUserByUsername, createUser } = require("../dao/user.dao")
const ApiError = require("../utils/ApiError")
const { hashPassword } = require("../utils/password")
const { generateAccessToken, generateRefreshToken, hashToken, REFRESH_COOKIE_NAME } = require("../utils/token")


const REFRESH_TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000;

const register =async ({username,email,password,userAgent,ipAddress }) => {
    
    const isExistEmail =  await findUserByEmail(email)
    if(isExistEmail){
        throw new ApiError(409,"Email already  in use")
    }

    const isExistUsername = await findUserByUsername(username);

    if(isExistUsername){
        throw new  ApiError(409,"Username alrady taken")
    }

    const passwordHash = await hashPassword(password)
///Insert the user row into PostgreSQL "users" table

    const user = await createUser({
        username,
        email,
        passwordHash
    });

////   Create their first logged-in session (tokens + DB row in "sessions")

const  sessionId =  crypto.randomUUID();
const accessToken =generateAccessToken(user)
const refreshToken =generateRefreshToken(user.id,sessionId);
const refreshTokenHash =hashToken(refreshToken)
const  expiresAt = new Date(Date.now() + REFRESH_TOKEN_TTL_MS)


await createSession({
    id:sessionId,
    userId:user.id,
    refreshTokenHash,
    expiresAt,
    userAgent,
    ipAddress 
})

return {user,accessToken,refreshToken}
}

module.exports = {register}