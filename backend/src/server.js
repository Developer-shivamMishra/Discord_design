require("dotenv").config()
const app =  require("./app.js")
const http = require("http")
const { connectDB } = require("./config/db.js")
const { initializeSocket } = require("./sockets/index.js")


const PORT = process.env.PORT || 3000


const  httpServer = http.createServer(app)

const  startServer = async () => {
    try {
        await connectDB();
        initializeSocket(httpServer)
        httpServer.listen(PORT, () => {

    console.log(`server running on port ${PORT}`);
    
})
    } catch (error) {
        console.log("Failed to start server : " ,  error);
        process.exit(1)
        
    }
}

startServer()