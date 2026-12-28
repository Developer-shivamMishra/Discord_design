const { createServerCategory, getServerCategories, updateServerCategory, deleteServerCategory } = require("../services/category.service")

const createCategoryController = async (req,res) => {
    const  serverId = req.params.id
    const {name} = req.body

    const category = await createServerCategory(serverId,name)

    return res.status(201).json({
        success: true,
        message: "Category created successfully",
        data: {
            category
        }
    });

}

const getCategoriesController = async (req,res) => {
    const serverId = req.params.id

    const categories = await getServerCategories(serverId)
     return res.status(200).json({
        success: true,
        message: "Category fethed successfully",
        data: {
            categories
        }
    });

}

const updateCategoryController = async (req,res) => {
    const serverId = req.params.id
    const categoryId = req.params.categoryId

    const {name} = req.body

    const category = await updateServerCategory(serverId,categoryId,name)
     return res.status(200).json({
        success: true,
        message: "Category updated successfully",
        data: {
            category
        }
    });
}

const deleteCategoryController = async (req,res) => {
    const serverId= req.params.id
    const categoryId  = req.params.categoryId

    await deleteServerCategory(serverId,categoryId)

     return res.status(200).json({
        success: true,
        message: "Category deleted successfully"
    });
}

module.exports = {
    createCategoryController,
    getCategoriesController,
    updateCategoryController,
    deleteCategoryController
};