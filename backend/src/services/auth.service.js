const { prisma } = require("../config/db")
const crypto = require("node:crypto");
const verifyGoogleIdToken = require("../config/google")
const { sendEmail } = require("../config/mailer")
const { createSession, findSessionById, revokedAllSession, revokedSession, revokedRefreshToken } = require("../dao/session.dao")
const { findUserByEmail, findUserByUsername, createUser, findUserById, findUserByGoogleId, linkGoogleAccount, createGoogleUser } = require("../dao/user.dao")
const { invalidateUserTokens, createToken, findTokenByHash, findLatestActiveToken, markTokenUsed, incrementsAttmepts } = require("../dao/varificationToken.dao")
const ApiError = require("../utils/ApiError")
const { generateVeriToken, hashOtp, generateOtp, verifyOtpHash } = require("../utils/otp")
const { hashPassword, comparePassword } = require("../utils/password")
const { generateAccessToken, generateRefreshToken, hashToken, REFRESH_COOKIE_NAME, verifyRefreshToken } = require("../utils/token")


const REFRESH_TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const EMAIL_VERIFY_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours
const OTP_TTL_MS = 10 * 60 * 1000; // 10 minutes
const MAX_OTP_ATTEMPTS = 5;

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

const sendVarifacationEmail = async (userId) => {
    const user  = await findUserById(userId)
    if(!user) throw new ApiError(404,"user not found");

    if(user.isEmailVerified) throw  new ApiError(400,"Email already Existed")
    
        await invalidateUserTokens(user.id,"EMAIL_VERIFY")

        const rawToken = generateVeriToken()
        await createToken({
            userId:user.id,
            type:"EMAIL_VERIFY",
            tokenHash:hashOtp(rawToken),
            expiresAt:new Date(Date.now() + EMAIL_VERIFY_TTL_MS)
        })

        await sendEmail({
            to:user.email,
            subject:"verfiy your email",
            text:`Your email verification token is ${rawToken}`,
            html:`<p>Your email verification token is ${rawToken} </p>`
        })
}

const verifyEmail = async (rawToken) => {

    const record = await findTokenByHash(hashOtp(rawToken),"EMAIL_VERIFY");
    if(!record){
        throw new ApiError(400,"Invalid  or  Expired Token")
    }
    const [,updateUser] =await prisma.$transaction([
        prisma.verificationToken.update({
            where:{id:record.id},
            data:{usedAt:new Date()}
        }),
        prisma.user.update({
            where:{id:record.userId},
            data:{isEmailVerified:true},
            select:{id:true,username:true,email:true,isEmailVerified:true}
        })
    ])

    return updateUser
}

const forgotPassword = async (email) => {
    const user= await findUserByEmail(email)
    if(!user) return

    await  invalidateUserTokens(user.id,"PASSWORD_RESET");
    
    const otp  = generateOtp()
    
    await createToken({
        userId:user.id,
        type:"PASSWORD_RESET",
        tokenHash:hashOtp(otp),
        expiresAt:new  Date(Date.now() + OTP_TTL_MS)
    })

    await sendEmail({
        to:user.email,
        subject:"Password reset otp",
        text: `Your password reset OTP is ${otp}. It expires in 10 minutes.`,
        html: `<p>Your password reset OTP is <b>${otp}</b>. It expires in 10 minutes.</p>`,
    })
}

const resetPassword = async ({email,otp,newPassword}) => {
    const user = await findUserByEmail(email);
    if(!user) throw new ApiError(400,"Invalid email or OTP");

    const record = await findLatestActiveToken(user.id,"PASSWORD_RESET");
    if(!record) throw new ApiError(400,"Invalid or expired OTP");

    if(record.attempts >= MAX_OTP_ATTEMPTS){
        await  markTokenUsed(record.id);
        throw new ApiError(429,"Too many wrong Attempts")
    }
    if(!verifyOtpHash(otp,record.tokenHash)){
        await incrementsAttmepts(record.id)
        throw new ApiError(400,"Invalid  or expired OTP")
    }

    const newPasswordHash = await hashPassword(newPassword);

    await prisma.$transaction([
    
        prisma.verificationToken.update({
        where:{id:record.id},
        data:{usedAt:new Date()}
        }),
        prisma.user.update({
            where:{id:user.id},
            data:{passwordHash:newPasswordHash}
        }),
        prisma.session.updateMany({
            where:{userId:user.id,revokedAt:null},
            data:{revokedAt:new Date()}
        })
    ])
}

const googleAuth = async ({idToken,userAgent,ipAddress}) => {
    let payload;
    try {
        payload  = await  verifyGoogleIdToken(idToken)
    } catch (error) {
        throw new ApiError(401,"Invalid  Google  Token")
    }

    if(!payload || !payload.email || !payload.email_verified){
        throw new  ApiError(401,"Google email is not verified")
    }

    const googleId = payload.sub
    const email = payload.email.toLowerCase()
    const avatarUrl = payload.picture || null

    let user =await findUserByGoogleId(googleId)
    if(!user){
        const existingByEmail = await findUserByEmail(email)
        if(existingByEmail){
            user =  await linkGoogleAccount(
                existingByEmail.id,
                googleId,
                existingByEmail.avatarUrl ||  avatarUrl
            )
        }else{
            const base = (payload.name || email.split("@")[0])
                .replace(/[^a-zA-Z0-9_]/g, "")
                .slice(0, 14) || "user";

             const username = `${base}_${crypto.randomInt(1000, 10000)}`;
             user = await createGoogleUser({ username, email, googleId, avatarUrl })
        }
    }

    const sessionId = crypto.randomUUID();
    const accessToken = generateAccessToken(user)
    const  refreshToken = generateRefreshToken(user.id,sessionId)
    const refreshTokenHash  =  hashToken(refreshToken)
    const expiresAt = new Date(Date.now()+REFRESH_TOKEN_TTL_MS)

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
module.exports = {register , login,getMyProfile,refreshTokens,logout,sendVarifacationEmail,verifyEmail,forgotPassword,resetPassword,googleAuth}