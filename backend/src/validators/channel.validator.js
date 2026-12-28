const {z} = require('zod');

const createChannelSchema = z.object({
    name: z.string().trim().min(1,"Channel name is required").max(100,"Channel name cannot exceed 100 characters"),

    type:z.enum(["TEXT","VOICE"]).default("TEXT"),
    topic:z.string().trim().max(1024).nullable().optional(),
    categoryId: z.uuid().nullable().optional()
})

const updateChannelSchema = z.object({
    name:z.string().trim().min(1).max(100).optional(),
    topic:z.string().trim().max(1024).nullable().optional(),
    categoryId:z.uuid().nullable().optional()
}).refine((data)=> Object.keys(data).length > 0,
{
    message:"At least one field is required to updated"
})

module.exports = {
    createChannelSchema,
    updateChannelSchema
}