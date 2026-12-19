
const { register, login, getMyProfile, refreshTokens, logout } = require("../services/auth.service");
const ApiError = require("../utils/ApiError");
const { REFRESH_COOKIE_NAME, refreshTokenCookieOptions } = require("../utils/token");

const  registerController = async (req,res) => {
    const{username,email,password} = req.body;
    const userAgent = req.get("user-agent") ||null
    const ipAddress = req.ip || null
    const {user,accessToken,refreshToken} = await register({
        username,
        email,
        password,
        userAgent,
        ipAddress
    })

res.cookie(REFRESH_COOKIE_NAME,refreshToken,refreshTokenCookieOptions)

res.status(200).json({
    success:true,
    message: "User created successfully",
    data:{
        user,
        accessToken   
    }
})
}

const loginController = async (req,res) => {
    const {email,password} = req.body
    if(!email || !password){
        throw new ApiError(401,"Email and password required")
    }

    const userAgent =req.get("user-agent") || null
    const ipAddress = req.ip || null

    const {user,accessToken,refreshToken} = await login({
        email,
        password,
        userAgent,
        ipAddress
    })

    res.cookie(REFRESH_COOKIE_NAME,refreshToken,refreshTokenCookieOptions)

    res.status(200).json({
        success:true,
        message:"Logged in successfully",
        data:{
            user,accessToken
        }
    })
}

const getMeController = async (req,res) => {
    const user = await getMyProfile(req.user.id)

    res.status(200).json({
        success:true,
        data:{
            user
        }
    })
}

const  refreshController = async (req,res) => {
    const incomingRefreshToken = req.cookies[REFRESH_COOKIE_NAME]
    if(!incomingRefreshToken){
        throw new ApiError(401,"Refresh token required")
    }
    const {user,accessToken,refreshToken} = await refreshTokens(incomingRefreshToken)

    res.cookie(REFRESH_COOKIE_NAME,refreshToken,refreshTokenCookieOptions)
    res.status(200).json({
        success:true,
        data:{
            user,
            accessToken,
            refreshToken
        }
    })
}

const logoutController = async (req,res) => {
    const incomingRefreshToken = req.cookies[REFRESH_COOKIE_NAME]
    if(!incomingRefreshToken){
        throw new ApiError(401,"Refresh token required")
    }
    const {maaxAge,...clearCookieOptions} = refreshTokenCookieOptions
    await logout(incomingRefreshToken)
    res.clearCookie(REFRESH_COOKIE_NAME,clearCookieOptions)
    res.status(200).json({
        success:true,
        message:"Logged out successfully"
    })
}

module.exports = {registerController,loginController , getMeController, refreshController, logoutController}