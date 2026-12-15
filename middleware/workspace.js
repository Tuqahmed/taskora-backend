const Workspace = require('../models/Workspace')

async function requireMember(req,res,next) {
    try{
        const workspace = await Workspace.findById(req.params.id)

        const membership = workspace?.members.find(
            (member)=> member.user.toString() === req.user._id.toString()
        )

        if(!workspace || !membership){
            return res.status(404).json({message: 'Workspace not found'})
        }

        req.workspace = workspace
        req.membership = membership
        next()
    }catch(err){
        res.status(500).json({message: err.message})
    }
}

function requireOwner(req,res,next){
    if(req.membership.role !== 'owner'){
        return res.status(403).json({message: 'Only the owner can do this action'})
    }
    next()
}

module.exports={
    requireMember,
    requireOwner
}