
const { findDirectConversation, createDirectConversation, findUserConversations } = require("../dao/conversation.dao")
const { findUserById } = require("../dao/user.dao")
const ApiError = require("../utils/ApiError")

const generateDirectKey = (userId,targetUserId)=>{
    return[userId,targetUserId].sort().join(":")
}

const getOrCreateDirectConversation= async (userId,targetUserId) => {
    
    if(userId === targetUserId){
        throw new ApiError(400,"You cannot start a conversation with yourself")
    }

    const targetUser = await findUserById(targetUserId)
     if (!targetUser) {
        throw new ApiError(404, "User not found");
    }

    const directKey = generateDirectKey(
        userId,targetUserId
    )

    const existingConversation= await findDirectConversation(directKey)

    if(existingConversation){
        return {
            conversation:existingConversation,
            created:false
        }
    }


    try {
        const conversation = await createDirectConversation(
            directKey,userId,targetUserId
        )

        return {
            conversation,created:true
        }
    } catch (error) {
        
        if (error.code === "P2002") {

            const conversation =
                await findDirectConversation(directKey);

            if (conversation) {
                return {
                    conversation,
                    created: false
                };
            }
        }

        throw error;
    }
}


const getMyConversations = async (userId) => {
    const conversations = await findUserConversations(userId)

    return conversations
}



module.exports = {
    getOrCreateDirectConversation,
    getMyConversations
};