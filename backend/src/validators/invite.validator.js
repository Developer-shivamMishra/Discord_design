const {z}= require("zod");

const  createInviteShema  = z.object({
    maxUses : z.number().int().min(1).max(1000).optional(),
    expiresInHours: z.number().int().min(1).max(168).optional()
})


module.exports = createInviteShema