const Workspace = require('../models/Workspace')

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
        }).sort({createdAt: -1})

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
        await req.workspace.deleteOne()

        res.json({message: 'Workspace deleted'})
    } catch (err) {
        return res.status(500).json({message: err.message})
    }
}

module.exports = {
    createWorkspace,
    getWorkspaces,
    getWorkspaceById,
    updateWorkspace,
    deleteWorkspace
}