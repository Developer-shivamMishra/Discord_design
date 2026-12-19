const { createSession, findSessionById, revokedAllSession, revokedSession, revokedRefreshToken } = require("../dao/session.dao")
const { findUserByEmail, findUserByUsername, createUser, findUserById } = require("../dao/user.dao")
const ApiError = require("../utils/ApiError")
const { hashPassword, comparePassword } = require("../utils/password")
const { generateAccessToken, generateRefreshToken, hashToken, REFRESH_COOKIE_NAME, verifyRefreshToken } = require("../utils/token")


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
const login = async({email,password,userAgent,ipAddress})=>{
        const user = await findUserByEmail(email)

        const isPasswordValid = await comparePassword(
            password,
            user ? user.passwordHash : null
        )
        if(!user ||  !isPasswordValid){
            throw new ApiError(401,"Invalid  email or  password")
        }

        const {passwordHash,...safeUser} = user 

        const sessionId = crypto.randomUUID();
        const accessToken = generateAccessToken(safeUser)
        const refreshToken = generateRefreshToken(safeUser.id,sessionId)
        const refreshTokenHash = hashToken(refreshToken)
        const expiresAt = new Date(Date.now() +REFRESH_TOKEN_TTL_MS)

        await createSession(
            {
            id:sessionId,
            userId:safeUser.id,
            refreshTokenHash,
            expiresAt,
            ipAddress,
            userAgent

        }
        )
        
        return {
          user: safeUser,accessToken,refreshToken
        }
    }

const getMyProfile = async (userId) => {
    const  user = await findUserById(userId)
    if(!user){
        throw new ApiError(404,"User not found")
    }

    return user
}

const refreshTokens = async (incomingRefreshTokens) => {
    if(!incomingRefreshTokens){
        throw new ApiError(401,"Refresh token required");
    }


    let payload;

   try {
     payload = verifyRefreshToken(incomingRefreshTokens);
   } catch (error) {
    throw new ApiError(401,"Invalid or expired refresh token")
   }

   const {sub : userId, sid : sessionId} = payload;

   const session = await findSessionById(sessionId)

   if(!session || session.userId !== userId){
        throw new ApiError(401,"Invalid session")
   }

   if(session.revokedAt || session.expiresAt <=  Date.now()){
        throw  new ApiError(401,"session expired or revoked")
   }

   const oldTokenHash=  hashToken(incomingRefreshTokens)

   if(session.refreshTokenHash !== oldTokenHash){
      await revokedAllSession(userId)

      throw new ApiError(  401,
    "Refresh token reuse detected. Please log in again")
   }

   const newAccessToken = generateAccessToken(session.user)
   const  newRefreshToken = generateRefreshToken(userId,sessionId)
   const newTokenHash  = hashToken(newRefreshToken)

   const update = await revokedRefreshToken(
    sessionId,
    userId,
    oldTokenHash,
    newTokenHash
   )
    if (update.count === 0) {
    await revokedAllSession(userId);
    throw new ApiError(401, "Refresh token reuse detected. Please log in again");
  }

  return {
    user: session.user,
    accessToken: newAccessToken,
    refreshToken: newRefreshToken,
  };
}

const logout= async (incomingRefreshToken) => {
    if(!incomingRefreshToken)return;

        const payload =  verifyRefreshToken(incomingRefreshToken)
        await revokedSession(payload.sid,payload.sub)
    
}
module.exports = {register , login,getMyProfile,refreshTokens,logout}