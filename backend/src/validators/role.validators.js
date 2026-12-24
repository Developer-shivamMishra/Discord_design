const{z} = require("zod")
const {ALL_PERMISSIONS} = require('../constants/permissions')

const createRoleSchema = z.object({
    name:z.string().trim().min(1,"Role name is required").max(50,"Role name cannot  exceed 50 characters"),
    permissions:z.array(z.enum(ALL_PERMISSIONS)).min(1,"At  least one permissionis required")
})

module.exports = createRoleSchema