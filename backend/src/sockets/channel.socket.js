const { z } = require("zod");
const { PERMISSIONS } = require("../constants/permissions");
const { findMemberPermissions } = require("../dao/role.dao");
const { findChannelById } = require("../dao/channel.dao");
const socketError = require("../utils/socketError");

const joinChannelSchema = z.object({
    serverId: z.uuid("Invalid server ID"),
    channelId: z.uuid("Invalid channel ID")
});

const leaveChannelSchema = z.object({
    channelId: z.uuid("Invalid channel ID")
});

const canViewChannel = (member, userId) => {

    if (member.server.ownerId === userId) return true;

    const permissions = new Set();

    for (const defaultRole of member.server.roles) {
        for (const permission of defaultRole.permissions) {
            permissions.add(permission);
        }
    }

    for (const memberRole of member.roles) {
        for (const permission of memberRole.role.permissions) {
            permissions.add(permission);
        }
    }

    return permissions.has(PERMISSIONS.VIEW_CHANNELS);
};

const registerChannelEvents = (socket, stopTyping) => {

    // Join channel
    socket.on("channel:join", async (data, callback) => {

        try {
            const result = joinChannelSchema.safeParse(data);

            if (!result.success) {
                return socketError(
                    socket,
                    callback,
                    "channel:error",
                    "Invalid server or channel ID"
                );
            }

            const { serverId, channelId } = result.data;
            const userId = socket.data.user.id;

            const member = await findMemberPermissions(
                serverId,
                userId
            );

            if (!member) {
                return socketError(
                    socket,
                    callback,
                    "channel:error",
                    "Server not found"
                );
            }

            if (!canViewChannel(member, userId)) {
                return socketError(
                    socket,
                    callback,
                    "channel:error",
                    "Missing VIEW_CHANNELS permission"
                );
            }

            const channel = await findChannelById(
                channelId,
                serverId
            );

            if (!channel) {
                return socketError(
                    socket,
                    callback,
                    "channel:error",
                    "Channel not found"
                );
            }

            if (channel.type !== "TEXT") {
                return socketError(
                    socket,
                    callback,
                    "channel:error",
                    "Only text channels are supported"
                );
            }

            const roomName = `channel:${channelId}`;

            await socket.join(roomName);

            console.log(
                `${socket.data.user.username} joined ${roomName}`
            );

            const response = {
                channelId,
                channelName: channel.name
            };

            if (typeof callback === "function") {
                return callback({
                    success: true,
                    message: "Channel joined successfully",
                    data: response
                });
            }

            socket.emit("channel:joined", response);

        } catch (error) {

            console.error("Channel join error:", error);

            return socketError(
                socket,
                callback,
                "channel:error",
                "Failed to join channel"
            );
        }
    });

    // Leave channel
    socket.on("channel:leave", async (data, callback) => {

        try {
            const result = leaveChannelSchema.safeParse(data);

            if (!result.success) {
                return socketError(
                    socket,
                    callback,
                    "channel:error",
                    "Invalid channel ID"
                );
            }

            const { channelId } = result.data;

            const roomName = `channel:${channelId}`;

            stopTyping(channelId);

            await socket.leave(roomName);

            console.log(
                `${socket.data.user.username} left ${roomName}`
            );

            if (typeof callback === "function") {
                return callback({
                    success: true,
                    message: "Channel left successfully",
                    data: {
                        channelId
                    }
                });
            }

            socket.emit("channel:left", {
                channelId
            });

        } catch (error) {

            console.error("Channel leave error:", error);

            return socketError(
                socket,
                callback,
                "channel:error",
                "Failed to leave channel"
            );
        }
    });
};

module.exports = registerChannelEvents;