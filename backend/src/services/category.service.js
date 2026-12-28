const { createCategory, findCategoriesByServerId, updateCategoryById, deleteCategoryById } = require("../dao/category.dao")

const createServerCategory  = async (serverId,name) => {
    const category = await createCategory(serverId,name)
    return category
}

const getServerCategories= async (serverId) => {
    const categories = await findCategoriesByServerId(serverId)

    return  categories.map((category)=>({
        id:category.id,
        name:category.name,
        position:category.position,
        createdAt:category.createdAt,
        channelCount:category.channelCount
    }))
}

const updateServerCategory  = async (serverId,categoryId,name) => {
    try {
        const category = await updateCategoryById(categoryId,serverId,name)
        return category
    } catch (error) {
         if (error.code === "P2025") {
            throw new ApiError(404, "Category not found");
        }

        throw error;
    }
}
const deleteServerCategory = async (serverId,categoryId) => {
    try {
        await deleteCategoryById(categoryId,serverId)
    } catch (error) {
         if (error.code === "P2025") {
            throw new ApiError(404, "Category not found");
        }

        throw error;
    }
}

module.exports = {
    createServerCategory,
    getServerCategories,
    updateServerCategory,
    deleteServerCategory
};