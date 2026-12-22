const {z}  = require('zod')

const createServerSchema = z.object({
    name:z.string().trim()
    .min(3,"Server name must be at least 3 characters")
    .max(100,"Server name cannot exceed 100 charaters")
})
const updateServerSchema=createServerSchema

module.exports = { createServerSchema,updateServerSchema}