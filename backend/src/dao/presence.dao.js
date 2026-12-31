
const { prisma } = require("../config/db")

const findPresenceRecipients = async (userId) => {

    return prisma.user.findMany({
        where: {
            id: {
                not: userId
            },

            OR: [
                {
                    memberships: {
                        some: {
                            server: {
                                members: {
                                    some: { userId }
                                }
                            }
                        }
                    }
                },

                {
                    conversationMemberships: {
                        some: {
                            conversation: {
                                members: {
                                    some: { userId }
                                }
                            }
                        }
                    }
                }
            ]
        },

        select: {
            id: true
        }
    })
}

module.exports = {
    findPresenceRecipients
}
