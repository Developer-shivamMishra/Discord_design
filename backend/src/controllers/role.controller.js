const { createServerRole, listServerRole, deleteServerRole, assignRole, removeRole } = require("../services/role.service");

const createRoleController = async (req,res) => {
    const serverId =req.params.id;
    
    const role = await createServerRole(serverId,req.body)

    return res.status(201).json({
    success: true,
    message: "Role created successfully",
    data: { role },
  });
}

const listRolesController = async (req,res) => {
    const serverId = req.params.id;

    const roles = await listServerRole(serverId)
     return res.status(200).json({
    success: true,
    message: "Roles fetched successfully",
    data: { roles },
  });
}

const deleteRoleController=async (req,res) => {
    const  {id:serverId,roleId} = req.params

    await deleteServerRole(serverId,roleId)
    return res.status(200).json({
    success: true,
    message: "Role deleted successfully",
  });

}

const assignRoleController = async (req, res) => {
  const { id: serverId, userId: targetUserId, roleId } = req.params;
  await assignRole(serverId, targetUserId, roleId);

  return res.status(200).json({
    success: true,
    message: "Role assigned to member successfully",
  });
};

const removeRoleController = async (req, res) => {
  const { id: serverId, userId: targetUserId, roleId } = req.params;
  await removeRole(serverId, targetUserId, roleId);

  return res.status(200).json({
    success: true,
    message: "Role removed from member successfully",
  });
};

module.exports = {
  createRoleController,
  listRolesController,
  deleteRoleController,
  assignRoleController,
  removeRoleController,
};