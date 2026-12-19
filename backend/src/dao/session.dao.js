const { prisma } = require("../config/db");
const { profileFields } = require("./user.dao");

/**
 * Whenever a user successfully logs in, create a new session record in PostgreSQL.
 */
const createSession = async ({ id,userId, refreshTokenHash, expiresAt, userAgent, ipAddress }) => {
  return prisma.session.create({
    data: {
    id,
      userId,
      refreshTokenHash,
      expiresAt,
      userAgent,
      ipAddress,
    },
  });
};

const findActiveSession = async (id, userId) => {
  return prisma.session.findUnique({
    where: {
      id,
      userId,
      revokedAt: null,
      expiresAt: {
        gt: new Date(),
      },
    },
  });
};

const findSessionById = async (id) => {
  return prisma.session.findUnique({
    where:{
      id
    },
    include:{
      user:{select:profileFields}
    }
  })
}

/**
 **Imagine Discord has a settings page called Manage Devices.
You open it to see your active login sessions.
This function retrieves those sessions.
 */
const getUserSession = async (userId) => {
  return prisma.session.findMany({
    where: {
      userId,
      revokedAt: null,
      expiresAt: {
        gt: new Date(),
      },
    },

    select: {
      ///Select which columns PostgreSQL should return.
      id: true,
      createdAt: true,
      expiresAt: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });
};
const revokedSession  = async (id,userId) => {
    return prisma.session.updateMany({
        where:{
            id,
            userId,
            revokedAt:null
        },

        data:{
            revokedAt:new Date()
        }
    })
}

/**
 * Logout from all device
 */
const revokedAllSession=async (userId) => {
    return prisma.session.updateMany({
       where:{
         userId,
        revokedAt:null
       },
       data:{
        revokedAt:new Date()
       }
    })
}

const revokedRefreshToken = async (id, userId, oldTokenHash, newTokenHash) => {
    return prisma.session.updateMany({
        where: {
            id,
            userId,
            refreshTokenHash: oldTokenHash,
            revokedAt: null,
            expiresAt: {
                gt: new Date()
            }
        },
        data: {
            refreshTokenHash: newTokenHash
        }
    })
}

module.exports = {
    createSession,findActiveSession,findSessionById,getUserSession,revokedAllSession,revokedSession,revokedRefreshToken
}