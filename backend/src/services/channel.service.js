const { findCategoryById } = require("../dao/category.dao")
const { createChannel, findChannelsByServerId, findChannelById, updateChannelById, deleteChannelById } = require("../dao/channel.dao")
const ApiError = require("../utils/ApiError")

const validateCategory = async (categoryId,serverId) => {
    
    if(categoryId == null) return

    const category = await findCategoryById(categoryId,serverId)

    if(!category) throw new ApiError(404,"Category not found in this server")
}

const createServerChannel = async (serverId,data) => {
    const {name,type,topic,categoryId}  = data

    await validateCategory(categoryId,serverId)

    return createChannel({
        serverId,
        name,
        type,
        topic:topic ?? null,
        categoryId:categoryId ??null
    })
}

const getServerChannels = async (serverId) => {
    return findChannelsByServerId(serverId)
}

const getChannelDetails = async (serverId,channelId) => {
    const  channel = await findChannelById(channelId,serverId)

    if(!channel) throw new ApiError(404,"Channel not found")

        return channel
}

const updateServerChannel = async (serverId,channelId,data) => {
    const updateData = {};

    if(data.name !== undefined){
        updateData.name = data.name
    }
    if(data.topic !== undefined){
        updateData.topic = data.topic
    }
    if(data.categoryId !==undefined){
        await validateCategory(
            data.categoryId,
            serverId
        )
         updateData.categoryId= data.categoryId
    }

   

    try {
        return  await updateChannelById(channelId,serverId,updateData)
    } catch (error) {
        if (error.code === "P2025") {
            throw new ApiError(404, "Channel not found");
        }

        throw error;
    }
}

const deleteServerChannel = async (
    serverId,
    channelId
) => {

    try {

        await deleteChannelById(
            channelId,
            serverId
        );

    } catch (error) {

        if (error.code === "P2025") {
            throw new ApiError(404, "Channel not found");
        }

        throw error;
    }
};

module.exports = {
    createServerChannel,
    getServerChannels,
    getChannelDetails,
    updateServerChannel,
    deleteServerChannel
};