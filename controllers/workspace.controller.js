const Workspace = require('../models/Workspace')
const User = require('../models/User')
const Task = require('../models/Task')

async function createWorkspace(req,res) {
    try {
        const {name} = req.body

        if (!name || !name.trim()) {
            return res.status(400).json({message:'Workspace name is required'})
        }

        const workspace = await Workspace.create({
            name,
            owner: req.user._id,
            members: [{user: req.user._id, role: 'owner'}]
        })

        res.status(201).json(workspace)
    } catch (err) {
        return res.status(500).json({message: err.message})
    }
}

async function getWorkspaces(req,res) {
    try {
        const workspaces = await Workspace.find({
            'members.user': req.user._id
        }).populate('members.user', 'username email').sort({createdAt: -1})

        res.json(workspaces)
    } catch (err) {
        return res.status(500).json({message: err.message})
    }
}

async function getWorkspaceById(req,res) {
    try {
        await req.workspace.populate("members.user", "username email")

        res.json(req.workspace)
    } catch (err) {
        return res.status(500).json({message: err.message})
    }
}

async function updateWorkspace(req,res) {
    try {
        const {name} = req.body

        if (!name || !name.trim()) {
            return res.status(400).json({message:'Workspace name is required'})
        }

        req.workspace.name = name
        await req.workspace.save()

        res.json(req.workspace)
    } catch (err) {
        return res.status(500).json({message: err.message})
    }
}

async function deleteWorkspace(req,res) {
    try {
        await Task.deleteMany({workspace: req.workspace._id})
        await req.workspace.deleteOne()

        res.json({message: 'Workspace deleted'})
    } catch (err) {
        return res.status(500).json({message: err.message})
    }
}

async function addMember(req,res) {
    try{
        const {email} = req.body

        if(!email){
            return res.status(400).json({message:'Email is required'})
        }

        const user = await User.findOne({email: email.toLowerCase().trim()})
        if(!user){
            return res.status(404).json({message:'User not found'})
        }

        const alreadyMember = req.workspace.members.some((member)=> member.user.toString() === user._id.toString())
        if(alreadyMember){
            return res.status(400).json({message:'User is already a member'})
        }

        req.workspace.members.push({user: user._id, role: 'member'})
        await req.workspace.save()
        await req.workspace.populate('members.user', 'username email')

        res.status(201).json(req.workspace)
    }catch (err) {
        return res.status(500).json({message: err.message})
    }
}

async function removeMember(req,res) {
    try{
        const {userId} = req.params
        const isSelf = userId === req.user._id.toString()
        const isOwner = req.membership.role === 'owner'

        if(!isOwner && !isSelf){
            return res.status(403).json({message:'You are not allowed to do this action'})
        }

        if(userId === req.workspace.owner.toString()){
            return res.status(400).json({message:"The owner can't be removed"})
        }

        const isMember = req.workspace.members.some((member)=> member.user.toString() === userId)
        if(!isMember){
            return res.status(404).json({message:'Member not found'})
        }

        req.workspace.members = req.workspace.members.filter((member)=> member.user.toString() !== userId)
        await req.workspace.save()
        await Task.updateMany(
            {workspace: req.workspace._id, assignedTo: userId},
            {$set: {assignedTo: null}}
        )

        res.json({message: isSelf ? 'You left the workspace' : 'Member removed'})
    }catch (err) {
        return res.status(500).json({message: err.message})
    }
}

module.exports = {
    createWorkspace,
    getWorkspaces,
    getWorkspaceById,
    updateWorkspace,
    deleteWorkspace,
    addMember,
    removeMember
}