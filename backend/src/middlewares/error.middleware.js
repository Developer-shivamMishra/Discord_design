const ApiError = require("../utils/ApiError")

const  errorHanlder  = (err,req,res,next)=>{
    const  statusCode=err.statusCode || 500
    const  message = err.message || "Internal server Error"

    res.status(statusCode).json({
        success:false,
        message,
        errors : err.error || [],
        ...(process.env.NODE_ENV === "development" && {stack:err.stack})
    })
}

const  notFoundHandler = (req,res,next)=>{
    next(new ApiError(404,"Not Found"))
}
module.exports = {
    errorHanlder,    notFoundHandler
}