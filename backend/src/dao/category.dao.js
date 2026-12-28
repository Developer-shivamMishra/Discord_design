const { prisma } = require("../config/db")

const createCategory =async (serverId,name) => {
    return prisma.$transaction(async (tx) => {
        const lastCategory = await tx.serverCategory.findFirst({
            where:{serverId},
            orderBy:{position:"desc"},
            select:{position:true}
        })

        const position = lastCategory ? lastCategory.position+1 : 0;

        return  tx.serverCategory.create({
            data:{serverId,name,position}
        })
    })
}

const findCategoriesByServerId = async (serverId) => {
    return prisma.serverCategory.findMany({
        where:{serverId},
        orderBy:[{position:"asc"},{id:"asc"}],
        select:{
            id:true,
            name:true,
            position:true,
            createdAt:true,
            _count:{
                select:{
                    channels:true
                }
            }
        }
        
    })
}

const findCategoryById = async (categoryId,serverId) => {
    return prisma.serverCategory.findUnique({
        where:{
            id:categoryId,
            serverId
        }
    })
}

const updateCategoryById  = async (categoryId,serverId,name) => {
    return  prisma.serverCategory.update({
        where:{
            id:categoryId,
            serverId
        },
        data:{name}
    })
}
const  deleteCategoryById  = async (categoryId,serverId) => {
    return prisma.serverCategory.delete({
        where:{id:categoryId,serverId}
    })
}

module.exports = {
    createCategory,
    findCategoriesByServerId,
    findCategoryById,
    updateCategoryById,
    deleteCategoryById
};