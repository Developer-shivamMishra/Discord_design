const bcrypt =require("bcryptjs")
const { randomBytes } = require("node:crypto")
const ApiError = require("./ApiError")
const  cost= 12

const  dummyhash = bcrypt.hashSync(randomBytes(32).toString('hex'),cost)


const checkpoint = (password) => {
    if(typeof password !== "string" || !password ||bcrypt.truncates(password)){
        throw new ApiError(400,"Invalid  password length")
    }
}

const hashPassword=async (password) => {
    await checkpoint(password)
    return bcrypt.hash(password,cost)
}

const comparePassword = async (password,passwordHash) => {
    await checkpoint(password)
    const  decode  = await bcrypt.compare(
        password,
        passwordHash || dummyhash
    )

    return Boolean(passwordHash) && decode
}

module.exports ={
    hashPassword,comparePassword
}