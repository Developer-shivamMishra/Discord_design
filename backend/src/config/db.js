const {PrismaClient} = require("@prisma/client")

const prisma  = new PrismaClient();

const connectDB= async () => {
    await prisma.$connect();
    console.log("PostgreSQL connect via Prisma");
    

}

module.exports = {prisma,connectDB}