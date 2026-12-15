const mongoose = require('mongoose')
const Workspace = require('../models/Workspace')
const Task = require('../models/Task')

async function getMembership(workspaceId, userId) {
    if(!mongoose.isValidObjectId(workspaceId)) return null

    const workspace = await Workspace.findById(workspaceId)
    const membership = workspace?.members.find((member)=> member.user.toString() === userId.toString())

    return membership ? {workspace, membership} : null
}

async function getTaskScope(workspaceId, userId) {
    if(!workspaceId) return {filter: {createdBy: userId, workspace: null}}

    const access = await getMembership(workspaceId, userId)
    if(!access) return null

    return {filter: {workspace: access.workspace._id}, ...access}
}

async function findAccessibleTask(taskId, userId) {
    const task = await Task.findById(taskId)
    if(!task) return null

    if(!task.workspace){
        return task.createdBy.toString() === userId.toString()
            ? {task, membership: null, workspace: null}
            : null
    }

    const access = await getMembership(task.workspace, userId)
    return access ? {task, ...access} : null
}

module.exports ={
    getTaskScope,
    findAccessibleTask
}