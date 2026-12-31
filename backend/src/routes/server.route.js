const express = require("express")
const authMiddleware = require("../middlewares/auth.middleware")
const { createServerSchema, updateServerSchema } = require("../validators/server.validator")
const { createServerController, getMyServerController, getServerDetailsController,updateServerController, deleteServerController, leaveServerController, getServerMembersController, getServerSidebarController } = require("../controllers/server.controller")
const validate = require("../middlewares/validate.middleware")
const createInviteShema = require("../validators/invite.validator")
const {createInviteController,getServerInvitesController} = require("../controllers/invite.controller")
const requirePermission = require("../middlewares/permissions.middlware")
const { createRoleController, listRolesController, removeRoleController, assignRoleController, deleteRoleController } = require("../controllers/role.controller")
const { PERMISSIONS } = require("../constants/permissions")
const createRoleSchema = require("../validators/role.validators")
const { kickMemberController, banMemberController, unbanMemberController, listBansController } = require("../controllers/moderations.controller")
const { createCategorySchema } = require("../validators/category.validator")
const { createCategoryController, getCategoriesController, updateCategoryController, deleteCategoryController } = require("../controllers/category.controller")
const { createChannelSchema, updateChannelSchema } = require("../validators/channel.validator")
const { createChannelController, getChannelsController, updateChannelController, deleteChannelController, getChannelDetailsController } = require("../controllers/channel.controller")
const {getMessageSchema,createMessageSchema, editMessageSchema} = require("../validators/message.validator")
const {getMessagesController,sendMessageController, editMessageController, deleteMessageController} = require("../controllers/message.controller")
const validateQuery = require("../middlewares/query.middleware")
const reactionSchema = require("../validators/reaction.validator")
const { addReactionController, removeReactionController } = require("../controllers/reaction.controller")

const ServerRouter = express.Router()

ServerRouter.post("/",authMiddleware,validate(createServerSchema),createServerController)
ServerRouter.get('/',authMiddleware,getMyServerController)
ServerRouter.get('/:id',authMiddleware,getServerDetailsController)
ServerRouter.patch('/:id',authMiddleware,validate(updateServerSchema),updateServerController)
ServerRouter.delete('/:id',authMiddleware,deleteServerController)
ServerRouter.post('/:id/invites',authMiddleware,validate(createInviteShema),createInviteController)
ServerRouter.get('/:id/invites',authMiddleware,getServerInvitesController)
ServerRouter.get('/:id/members',authMiddleware,getServerMembersController)
ServerRouter.post('/:id/leave',authMiddleware,leaveServerController)
ServerRouter.post('/:id/roles',authMiddleware,requirePermission(PERMISSIONS.MANAGE_ROLES),validate(createRoleSchema),createRoleController)
ServerRouter.get('/:id/roles',authMiddleware,requirePermission(PERMISSIONS.VIEW_CHANNELS),listRolesController)
ServerRouter.delete("/:id/roles/:roleId", authMiddleware, requirePermission(PERMISSIONS.MANAGE_ROLES), deleteRoleController);
ServerRouter.post("/:id/members/:userId/roles/:roleId", authMiddleware, requirePermission(PERMISSIONS.MANAGE_ROLES), assignRoleController);
ServerRouter.delete("/:id/members/:userId/roles/:roleId", authMiddleware, requirePermission(PERMISSIONS.MANAGE_ROLES), removeRoleController);
ServerRouter.delete('/:id/members/:userId',authMiddleware,requirePermission(PERMISSIONS.KICK_MEMBERS),kickMemberController)
ServerRouter.post('/:id/bans/:userId',authMiddleware,requirePermission(PERMISSIONS.BAN_MEMBERS),banMemberController)
ServerRouter.delete('/:id/bans/:userId',authMiddleware,requirePermission(PERMISSIONS.BAN_MEMBERS),unbanMemberController)
ServerRouter.get('/:id/bans',authMiddleware,requirePermission(PERMISSIONS.BAN_MEMBERS),listBansController)

ServerRouter.post("/:id/categories",authMiddleware,requirePermission(PERMISSIONS.MANAGE_CHANNELS),validate(createCategorySchema),createCategoryController)
ServerRouter.get("/:id/categories",authMiddleware,requirePermission(PERMISSIONS.VIEW_CHANNELS),getCategoriesController)
ServerRouter.patch("/:id/categories/:categoryId",authMiddleware,requirePermission(PERMISSIONS.MANAGE_CHANNELS),validate(createCategorySchema),updateCategoryController)
ServerRouter.delete( "/:id/categories/:categoryId",authMiddleware,requirePermission(PERMISSIONS.MANAGE_CHANNELS),
    deleteCategoryController
);

// Create channel
ServerRouter.post("/:id/channels",authMiddleware,requirePermission(PERMISSIONS.MANAGE_CHANNELS),validate(createChannelSchema),createChannelController)

// Get all channels
ServerRouter.get(
    "/:id/channels",
    authMiddleware,
    requirePermission(PERMISSIONS.VIEW_CHANNELS),
    getChannelsController
)

// Update channel
ServerRouter.patch(
    "/:id/channels/:channelId",
    authMiddleware,
    requirePermission(PERMISSIONS.MANAGE_CHANNELS),
    validate(updateChannelSchema),
    updateChannelController
);
ServerRouter.get(
    "/:id/channels/:channelId",
    authMiddleware,
    requirePermission(PERMISSIONS.VIEW_CHANNELS),
    getChannelDetailsController
);


// Delete channel
ServerRouter.delete(
    "/:id/channels/:channelId",
    authMiddleware,
    requirePermission(PERMISSIONS.MANAGE_CHANNELS),
    deleteChannelController
);

ServerRouter.get("/:id/sidebar",authMiddleware,requirePermission(PERMISSIONS.VIEW_CHANNELS),getServerSidebarController)

ServerRouter.post(
    "/:id/channels/:channelId/messages",
    authMiddleware,
    requirePermission(PERMISSIONS.VIEW_CHANNELS),
    requirePermission(PERMISSIONS.SEND_MESSAGES),
    validate(createMessageSchema),
    sendMessageController

)

ServerRouter.get("/:id/channels/:channelId/messages",authMiddleware,
    requirePermission(PERMISSIONS.VIEW_CHANNELS),
    validateQuery(getMessageSchema),
   getMessagesController
)

ServerRouter.patch("/:id/channels/:channelId/messages/:messageId",
    authMiddleware,
    requirePermission(PERMISSIONS.VIEW_CHANNELS),
    requirePermission(PERMISSIONS.SEND_MESSAGES),
    validate(editMessageSchema),
    editMessageController
)

ServerRouter.delete("/:id/channels/:channelId/messages/:messageId",
    authMiddleware,
    requirePermission(PERMISSIONS.VIEW_CHANNELS),
   deleteMessageController
)

ServerRouter.put("/:id/channels/:channelId/messages/:messageId/reactions",
    authMiddleware,
    requirePermission(PERMISSIONS.VIEW_CHANNELS),
        validate(reactionSchema),
        addReactionController 
)
ServerRouter.delete("/:id/channels/:channelId/messages/:messageId/reactions",
    authMiddleware,
    requirePermission(PERMISSIONS.VIEW_CHANNELS),
     validate(reactionSchema),
     removeReactionController
)
module.exports = { ServerRouter}