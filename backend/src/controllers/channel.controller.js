const {
    createServerChannel,
    getServerChannels,
    getChannelDetails,
    updateServerChannel,
    deleteServerChannel
} = require("../services/channel.service");


const createChannelController = async (req, res) => {

    const serverId = req.params.id;

    const channel = await createServerChannel(
        serverId,
        req.body
    );

    return res.status(201).json({
        success: true,
        message: "Channel created successfully",
        data: {
            channel
        }
    });
};


const getChannelsController = async (req, res) => {

    const serverId = req.params.id;

    const channels = await getServerChannels(serverId);

    return res.status(200).json({
        success: true,
        message: "Channels fetched successfully",
        data: {
            channels
        }
    });
};


const getChannelDetailsController = async (req, res) => {

    const serverId = req.params.id;
    const channelId = req.params.channelId;

    const channel = await getChannelDetails(
        serverId,
        channelId
    );

    return res.status(200).json({
        success: true,
        message: "Channel fetched successfully",
        data: {
            channel
        }
    });
};


const updateChannelController = async (req, res) => {

    const serverId = req.params.id;
    const channelId = req.params.channelId;

    const channel = await updateServerChannel(
        serverId,
        channelId,
        req.body
    );

    return res.status(200).json({
        success: true,
        message: "Channel updated successfully",
        data: {
            channel
        }
    });
};


const deleteChannelController = async (req, res) => {

    const serverId = req.params.id;
    const channelId = req.params.channelId;

    await deleteServerChannel(
        serverId,
        channelId
    );

    return res.status(200).json({
        success: true,
        message: "Channel deleted successfully"
    });
};


module.exports = {
    createChannelController,
    getChannelsController,
    getChannelDetailsController,
    updateChannelController,
    deleteChannelController
};