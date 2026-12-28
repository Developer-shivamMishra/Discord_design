const { createNewServer, getMyServers, getServerDetails, updateServer, deleteServer, getServerMember, leaveServer, getServerSidebar } = require("../services/server.service");

const createServerController = async (req,res) => {
    const  {name} = req.body;

    const userId= req.user.id
    console.log(req.user);
    console.log(userId);
    
    const  server = await createNewServer({
        name,
        userId
    })

    return res.status(201).json({
        success:true,
        message:"Server created successfully",
        data:{
            server
        }
    })
}

const getMyServerController  = async (req,res) => {
    const userId=req.user.id;

    const servers = await  getMyServers(userId)

    return res.status(200).json({
        success:true,
        message:"Servers fetched successfully",
        data:{
            servers
        }
    })
}

const getServerDetailsController= async (req,res) => {
    const  serverId = req.params.id
    const  userId = req.user.id
    const server = await  getServerDetails(serverId,userId)

    return res.status(200).json({
        success:true,
        message:"Server details fetched successfully",
        data:{server}
    })
}

const updateServerController = async (req,res) => {
    const serverId = req.params.id
    const userId =req.user.id
    const {name} = req.body

    const server = await  updateServer(
        serverId,
        userId,
        name
    )
     return res.status(200).json({
        success: true,
        message: "Server updated successfully",
        data: {
            server
        }
    });
}
const deleteServerController = async (req,res) => {
    const serverId = req.params.id
    const userId = req.user.id

    await deleteServer(serverId,userId)
     return res.status(200).json({
        success: true,
        message: "Server deleted successfully"
    });
}

const getServerMembersController = async (req,res) => {
    const  members  = await getServerMember(req.params.id,req.user.id)

    return res.status(200).json({
        success:true,
        message:"Server members fethed succesfully",
        data:{members}
    })
}

const leaveServerController  =  async (req,res) => {
    const members = await leaveServer(req.params.id,req.user.id)
      return res.status(200).json({
    success: true,
    message: "Left server successfully",
    data:{
        members
    }
  });

}

const getServerSidebarController  = async (req,res) => {
    const serverId = req.params.id

    const sidebar  = await getServerSidebar(serverId)
    return res.status(200).json({
        success: true,
        message: "Server sidebar fetched successfully",
        data: {
            sidebar
        }
    });
}
module.exports= {createServerController,getMyServerController,getServerDetailsController,updateServerController,deleteServerController,getServerMembersController,leaveServerController,getServerSidebarController}