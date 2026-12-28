const { kickMember, banMember, unbanMember, listServerBans } = require("../services/moderations.service")

const kickMemberController = async (req,res) => {
    await kickMember({
        serverId:req.params.id,
        actorUserId:req.user.id,
        targetUserId:req.params.userId
    })
      return res.status(200).json({
    success: true,
    message: "Member kicked successfully",
  });
}

const banMemberController = async (req,res) => {
    await banMember({
    serverId: req.params.id,
    actorUserId: req.user.id,
    targetUserId: req.params.userId,
    reason: req.body?.reason,
    })
     return res.status(200).json({
    success: true,
    message: "Member banned successfully",
  });
}

const unbanMemberController = async (req, res) => {
  await unbanMember(req.params.id, req.params.userId);

  return res.status(200).json({
    success: true,
    message: "User unbanned successfully",
  });
};

const listBansController = async (req, res) => {
  const bans = await listServerBans(req.params.id);

  return res.status(200).json({
    success: true,
    message: "Server bans fetched successfully",
    data: { bans },
  });
};

module.exports = {
  kickMemberController,
  banMemberController,
  unbanMemberController,
  listBansController,
};