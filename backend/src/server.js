require("dotenv").config()
const app =  require("./app.js")
const http = require("http")


const PORT = process.env.PORT || 3000


const  httpServer = http.createServer(app)

httpServer.listen(PORT, () => {

    console.log(`server running on port ${PORT}`);
    
})