const express = require("express")
const cors= require('cors')
const helmet = require('helmet')
const morgon = require('morgan')
const cookieParser = require("cookie-parser")
const {errorHanlder,notFoundHandler} = require("./middlewares/error.middleware")
const { prisma } = require("./config/db")
const authRouter = require("./routes/auth.routes")
const userRouter = require("./routes/user.route")
const { ServerRouter } = require("./routes/server.route")
const inviteRouter = require("./routes/invite.route")
const ConvoRotuer = require("./routes/conversations.route")





const app = express()

app.use(helmet())
app.use(cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials:true
}))

app.use(morgon("dev"))
app.use(express.json())
app.use(cookieParser())

//Router
app.get('/api/health', async(req, res) => {
    await  prisma.$queryRaw`SELECT 1`
    res.status(200).json(
        { message: 'Server is healthy' ,
            success:true,
            status:"ok"
        });
})

app.use('/api/auth',authRouter)
app.use('/api/user',userRouter)
app.use("/api/server",ServerRouter)
app.use("/api/invite",inviteRouter)
app.use("/api/conversations",ConvoRotuer)
app.use(notFoundHandler)
app.use(errorHanlder)

module.exports =  app