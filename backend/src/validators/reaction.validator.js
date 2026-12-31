const {z} = require('zod');

const reactionSchema=z.object({
    emoji:z.string().trim().min(1,"Emoji is required").regex(/^\p{RGI_Emoji}$/v, "Please provide a single valid emoji")
})


module.exports = reactionSchema