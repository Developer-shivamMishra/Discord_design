
const{prisma} = require("../config/db")

const  createToken = ({userId,type,tokenHash,expiresAt})=>{
    return prisma.verificationToken.create({
        data:{userId,tokenHash,expiresAt,type}
    })
}


const findTokenByHash = (tokenHash,type)=>{
    return prisma.verificationToken.findFirst({
        where:{
            tokenHash,
            type,
            usedAt:null,
            expiresAt:{gt:new Date()}
        }
    })
}

const findLatestActiveToken = (userId,type)=>{
    return prisma.verificationToken.findFirst({
        where:{
            userId,type,
            usedAt:null,
            expiresAt:{gt:new Date()}
        },
        orderBy:{createdAt:"desc"}
    })
}

const invalidateUserTokens = (userId,type)=>{
    return prisma.verificationToken.updateMany({
        where:{userId,type,usedAt:null},
        data:{usedAt:new Date()}
    })
}

const markTokenUsed = (id)=>{
    return prisma.verificationToken.update({
        where:{id},
        data:{usedAt:new Date()}
    })
}

const incrementsAttmepts = (id)=>{
    return  prisma.verificationToken.update({
        where:{id},
        data:{attempts : {increment:1}}
    })
}

module.exports= {
    createToken,findTokenByHash,findLatestActiveToken,invalidateUserTokens,markTokenUsed,incrementsAttmepts
}