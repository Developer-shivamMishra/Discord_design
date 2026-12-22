const { prisma } = require("../config/db");

const profileFields = {
  id: true,
  username: true,
  email: true,
  avatarUrl: true,
  bio: true,
  isEmailVerified: true,
  createdAt: true,
};

const createUser = async ({ username, email, passwordHash }) => {
  return prisma.user.create({
    data: {
      username,
      email,
      passwordHash,
    },
    select: profileFields,
  });
};

const findUserByEmail = async (email) => {
  return prisma.user.findUnique({
    where: { email },
    select: {
      ...profileFields,
      passwordHash: true,
    },
  });
};

const findUserByUsername = async (username) => {
  return prisma.user.findUnique({
    where: { username },
    select: {
      id: true,
    },
  });
};

const findUserById = async (id) => {
  return prisma.user.findUnique({
    where: { id },
    select: profileFields,
  });
};

const markEmailVerified = (id)=>{
  return  prisma.user.update({
    where:{id},
    data:{isEmailVerified:true},
    select:profileFields
  })
}

const updateUserPassword= (id,passwordHash)=>{
  return prisma.user.update({
    where:{id},
    data:{passwordHash},
    select:profileFields
  })
}

const findUserByGoogleId = (googleId)=>{
  return prisma.user.findUnique({
    where:{googleId},select:profileFields
  })
}

const  linkGoogleAccount = (id,googleId,avatarUrl)=>{
  return prisma.user.update({
    where:{id},data:{googleId,isEmailVerified:true,avatarUrl},
    select:profileFields
  })
}

const createGoogleUser= ({username,email,googleId,avatarUrl})=>{
  return  prisma.user.create({
    data:{username,email,googleId,avatarUrl,isEmailVerified:true},
    select:profileFields
  })
}
module.exports = {
  createUser,
  findUserByEmail,
  findUserByUsername,
  findUserById,
  profileFields,
  updateUserPassword,
  markEmailVerified,
  findUserByGoogleId,
  linkGoogleAccount,
  createGoogleUser
};
