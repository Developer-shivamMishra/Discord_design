const {z} = require("zod")


const editMessageSchema = z.object({
    content:z.string().trim().min(1,"Message cannot be empty").max(2000,"Message cannot exceed 2000 characters")
})

const createMessageSchema = editMessageSchema.extend({
    replyToId: z.uuid("Invalid reply message ID").optional()
})

const getMessageSchema = z.object({
    limit:z.coerce.number().int("Limit must be an integer").min(1,"Limit must be atleast 1").
    max(100,"Limit  cannot exceed 100").default(50),
    cursor:z.uuid("Invalid message cursor").optional()
})

module.exports = {createMessageSchema,getMessageSchema,editMessageSchema}
