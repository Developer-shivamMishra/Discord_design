const { createServerInvite, getServerInvite, previewInvite, revokeInvite, joinServerByInvite } = require("../services/invite.service");

const createInviteController = async (req,res) => {
    const serverId  = req.params.id;
    const userId = req.user.id;

    const {maxUses , expiresInHours} = req.body


    const invite = await createServerInvite({
        serverId,
        userId,
        maxUses,
        expiresInHours
    })

    return res.status(201).json({
        success:true,
        message : "Invitations  created successfully",
        data:{
            invite
        }
    })
}

const getServerInvitesController = async (req,res) => {
    const serveId = req.params.id
    const userId  =   req.user.id

    const invites= await getServerInvite(serveId,userId)
     return res.status(200).json({
        success: true,
        message: "Invitations fetched successfully",
        data: {
            invites
        }
    });
}
const previewInviteController = async (req, res) => {

    const { code } = req.params;

    const invite = await previewInvite(code);

    return res.status(200).json({
        success: true,
        message: "Invitation fetched successfully",
        data: {
            invite
        }
    });
};

const revokeInviteController = async (req, res) => {

    const { code } = req.params;
    const userId = req.user.id;

    await revokeInvite(code, userId);

    return res.status(200).json({
        success: true,
        message: "Invitation revoked successfully"
    });
};

const joinInviteController = async (req,res) => {
    const {code} = req.params
    const userId  = req.user.id


    const memeberShip = await joinServerByInvite(code,userId)
      return res.status(200).json({
    success: true,
    message: "Joined server successfully",
    data: { memeberShip },
  });
}

module.exports = {createInviteController,previewInviteController,revokeInviteController,getServerInvitesController,joinInviteController}