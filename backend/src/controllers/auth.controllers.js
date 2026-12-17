
const { register } = require("../services/auth.service");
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

module.exports  =registerController