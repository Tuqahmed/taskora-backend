const Task = require('../models/Task')
const Category = require('../models/Category')
const {getTaskScope, findAccessibleTask} = require('../middleware/taskAccess')

const populate = [
    {path: 'category', select: 'name color'},
    {path: 'assignedTo', select: 'username'},
    {path: 'createdBy', select: 'username'},
    {path: 'completedBy', select: 'username'}
]

async function createTask(req,res) {
    try {
        const {title, description, priority, status, dueDate, category, workspace, assignedTo} = req.body

        if (!title) {
            return res.status(400).json({message:'Task title is required'})
        }

        const scope = await getTaskScope(workspace, req.user._id)
        if (!scope) {
            return res.status(404).json({message:'Workspace not found'})
        }

        const data = {
            title,
            description,
            priority,
            status,
            dueDate,
            createdBy: req.user._id
        }

        if(status === 'completed'){
            data.completedAt = new Date()
            data.completedBy = req.user._id
        }

        if(workspace){
            data.workspace = workspace

            if(assignedTo){
                const isMember = scope.workspace.members.some((member)=> member.user.toString() === assignedTo)
                if (!isMember) {
                    return res.status(400).json({message:'Assignee must be a workspace member'})
                }
                data.assignedTo = assignedTo
            }
        }else if(category){
            const owned = await Category.findOne({
                _id: category,
                user: req.user._id
            })
            if(!owned){
                return res.status(400).json({message:'Invalid category'})
            }
            data.category = category
        }

        const task = await Task.create(data)
        await task.populate(populate)

        res.status(201).json(task)
    } catch (err) {
        return res.status(500).json({message: err.message})
    }
}

async function getTasks(req,res) {
    try {
        const {search, status, priority, category, workspace, assignedTo} = req.query

        const scope = await getTaskScope(workspace, req.user._id)
        if (!scope) {
            return res.status(404).json({message:'Workspace not found'})
        }

        const filter = {...scope.filter}

        if (search){
            filter.title = {$regex: search, $options: "i"}
        }

        if(status) filter.status = status
        if(priority) filter.priority = priority
        if(category) filter.category = category
        if(workspace && assignedTo === 'me') filter.assignedTo = req.user._id

        const tasks = await Task.find(filter).populate(populate).sort({createdAt: -1})

        res.json(tasks)
    } catch (err) {
        return res.status(500).json({message: err.message})
    }
}

async function getTaskById(req,res) {
    try {
        const access = await findAccessibleTask(req.params.id, req.user._id)
        if (!access) {
            return res.status(404).json({message:'Task not found'})
        }

        await access.task.populate(populate)
        res.json(access.task)
    } catch (err) {
        return res.status(500).json({message: err.message})
    }
}

async function updateTask(req,res) {
    try {
        const access = await findAccessibleTask(req.params.id, req.user._id)
        if (!access) {
            return res.status(404).json({message:'Task not found'})
        }

        const {task} = access
        const {category, assignedTo} = req.body

        const prevStatus = task.status

        for (const field of ['title', 'description', 'priority', 'status', 'dueDate']){
            if(req.body[field] !== undefined) task[field] = req.body[field]
        }

        if(task.status !== prevStatus){
            if(task.status === 'completed'){
                task.completedAt = new Date()
                task.completedBy = req.user._id
            }else if(prevStatus === 'completed'){
                task.completedAt = null
                task.completedBy = null
            }
        }

        if(task.workspace){
            if(assignedTo !== undefined){
                if(assignedTo){
                    const isMember = access.workspace.members.some((member)=> member.user.toString() === assignedTo)
                    if (!isMember) {
                        return res.status(400).json({message:'Assignee must be a workspace member'})
                    }
                }
                task.assignedTo = assignedTo || null
            }
        }else if(category !== undefined){
            if(category){
                const owned = await Category.findOne({
                    _id: category,
                    user: req.user._id
                })
                if(!owned){
                    return res.status(400).json({message:'Invalid category'})
                }
            }
            task.category = category || null
        }

        await task.save()
        await task.populate(populate)

        res.json(task)
    } catch (err) {
        return res.status(500).json({message: err.message})
    }
}

async function deleteTask(req,res) {
    try {
        const access = await findAccessibleTask(req.params.id, req.user._id)
        if (!access) {
            return res.status(404).json({message:'Task not found'})
        }

        const {task, membership} = access
        const isCreator = task.createdBy.toString() === req.user._id.toString()

        if(task.workspace && membership.role !== 'owner' && !isCreator){
            return res.status(403).json({message: 'You are not allowed to do this action'})
        }

        await task.deleteOne()

        res.json({message: 'Task deleted'})
    } catch (err) {
        return res.status(500).json({message: err.message})
    }
}

async function getTaskStats(req,res) {
    try {
        const scope = await getTaskScope(req.query.workspace, req.user._id)
        if (!scope) {
            return res.status(404).json({message:'Workspace not found'})
        }

        const base = scope.filter
        const now = new Date()
        const nextWeek = new Date()
        nextWeek.setDate(nextWeek.getDate() + 7)

        const notDone = {$ne: 'completed'}

        const [total, pending, inProgress, completed, overdue, upcoming] = await Promise.all([
            Task.countDocuments(base),
            Task.countDocuments({...base, status: 'pending'}),
            Task.countDocuments({...base, status: 'in-progress'}),
            Task.countDocuments({...base, status: 'completed'}),
            Task.countDocuments({...base, status: notDone, dueDate: {$lt: now}}),
            Task.find({
                ...base,
                status: notDone,
                dueDate: {$gte: now, $lte: nextWeek}
            }).populate(populate).sort({dueDate: 1}).limit(5)
        ])

        const completionRate = total ? Math.round((completed / total) * 100) : 0

        res.json({
            total,
            pending,
            inProgress,
            completed,
            overdue,
            completionRate,
            upcoming
        })
    } catch (err) {
        return res.status(500).json({message: err.message})
    }
}

module.exports = {
    createTask, 
    getTasks,
    getTaskById,
    updateTask,
    deleteTask,
    getTaskStats
}