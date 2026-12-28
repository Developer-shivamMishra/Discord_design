const { findMemberPermissions } = require("../dao/role.dao");
const ApiError = require("../utils/ApiError");

const  requirePermission= (permission) => {
    
    return async (req,res,next)=>{
    const serverId = req.params.id;
    const userId = req.user.id

    const member = await findMemberPermissions(serverId,userId)

    if(!member) throw new ApiError(404,"Server not found")
    
    if(member.server.ownerId === userId) return next();

    const perm = new Set()

    for(const defaultRole of member.server.roles){
        for(const p   of defaultRole.permissions){
            perm.add(p)
        }
    }

    for (const memberRole of member.roles) {
      for (const p of memberRole.role.permissions) {
        perm.add(p);
      }
    }

    if (!perm.has(permission)) {
      return next(new ApiError(403, `Missing permission: ${permission}`));
    }

    next()
    }
   
}


module.exports = requirePermission