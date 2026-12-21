const crypto = require("node:crypto");


const generateOtp = ()=>{
    return crypto.randomInt(100000,1000000).toString();
}


const generateVeriToken = ()=>{
    return crypto.randomBytes(32).toString('hex')
}

const hashOtp = (value)=>{
    return  crypto
        .createHmac("sha256",process.env.OTP_SECRET)
        .update(value)
        .digest('hex')
}

const verifyOtpHash =(input,storedHash)=>{
    const  inputHash=hashOtp(input);
    return crypto.timingSafeEqual(
        Buffer.from(inputHash,'hex'),
        Buffer.from(storedHash,"hex")
    )
}

module.exports={
    generateOtp,
    generateVeriToken,
    hashOtp,
    verifyOtpHash
}