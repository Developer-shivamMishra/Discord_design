const { prisma } = require("../config/db");

const createServer = async ({ name, ownerId }) => {
  return prisma.server.create({
    data: {
      name,
      owner: { connect: { id: ownerId } },
      members: {
        create: {
          user: {
            connect: {
              id: ownerId,
            },
          },
        },
      },
    },

    include: {
      members: true,
    },
  });
};

const findServersByUserId = async (userId) => {
  return prisma.server.findMany({
    where: { members: { some: { userId } } },
    select: {
      id: true,
      name: true,
      ownerId: true,
      _count: { select: { members: true } },
    },
    orderBy: {
      name: "asc",
    },
  });
};

const findServerById = async (serverId, userId) => {
  return prisma.server.findFirst({
    where: {
      id: serverId,
      members: {
        some: {
          userId,
        },
      },
    },

    select: {
      id: true,
      name: true,
      ownerId: true,

      owner: {
        select: {
          id: true,
          username: true,
          avatarUrl: true,
        },
      },

      _count: {
        select: {
          members: true,
        },
      },
    },
  });
};

const updateServerById = async (serverId, ownerId, name) => {
    return prisma.server.update({
        where: {
            id: serverId,
            ownerId
        },

        data: {
            name
        },

        select: {
            id: true,
            name: true,
            ownerId: true
        }
    });
};

const deleteServerById= async (serverId,ownerId) => {
    return prisma.server.delete({
        where:{
            id:serverId,
            ownerId
        }
    })
}
module.exports = { createServer, findServersByUserId, findServerById ,updateServerById,deleteServerById};
