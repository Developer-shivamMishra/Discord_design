const { z } = require("zod");


const createDirectConversationSchema  = z.object({
    targetUserId:z.uuid("Enter a  valid receipient ID")
})


module.exports = createDirectConversationSchema 