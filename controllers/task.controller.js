const Task = require('../models/Task')
const Category = require('../models/Category')
const {getTaskScope, findAccessibleTask} = require('../middleware/taskAccess')

const populate = [
    {path: 'category', select: 'name color'},
    {path: 'assignedTo', select: 'username'},
    {path: 'createdBy', select: 'username'}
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

        const date = {
            title,
            description,
            priority,
            status,
            dueDate,
            createdBy: req.user._id
        }

        if(workspace){
            data.workspace = workspace

            if(assignedTo){
                const isMember = scope.workspace.members.some((member)=> member.user.toString() === assignedTo)
                if (!isMember) {
                    return res.status(400).json({message:'Assigned must be a workspace member'})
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
        const task = await Task.findOne({
            _id: req.params.id,
            createdBy: req.user._id
        }).populate("category", "name color")

        if(!task){
            return res.status(404).json({message:'Task not found'})
        }

        res.json(task)
    } catch (err) {
        return res.status(500).json({message: err.message})
    }
}

async function updateTask(req,res) {
    try {
        const {title, description, priority, status, dueDate, category} = req.body

        if(category){
            const mine = await Category.findOne({
                _id: category,
                user: req.user._id
            })
            if(!mine){
                return res.status(400).json({message:'Invalid category'})
            }
        }

        const task = await Task.findOneAndUpdate(
            {_id: req.params.id, createdBy: req.user._id},
            {title, description, priority, status, dueDate, category},
            {new: true, runValidators: true}
        ).populate("category", "name color")

        if(!task){
            return res.status(404).json({message: 'Task not found'})
        }

        res.json(task)
    } catch (err) {
        return res.status(500).json({message: err.message})
    }
}

async function deleteTask(req,res) {
    try {
        const task = await Task.findOneAndDelete({
            _id: req.params.id, 
            createdBy: req.user._id
        })

        if(!task){
            return res.status(404).json({message: 'Task not found'})
        }

        res.json({message: 'Task deleted'})
    } catch (err) {
        return res.status(500).json({message: err.message})
    }
}

async function getTaskStats(req,res) {
    try {
        const user = req.user._id
        const now = new Date()
        const nextWeek = new Date()
        nextWeek.setDate(nextWeek.getDate() + 7)

        const notDone = {$ne: 'completed'}

        const [total, pending, inProgress, completed, overdue, upcoming] = await Promise.all([
            Task.countDocuments({createdBy: user}),
            Task.countDocuments({createdBy: user, status: 'pending'}),
            Task.countDocuments({createdBy: user, status: 'in-progress'}),
            Task.countDocuments({createdBy: user, status: 'completed'}),
            Task.countDocuments({createdBy: user, status: notDone, dueDate: {$lt: now}}),
            Task.find({
                createdBy: user,
                status: notDone,
                dueDate: {$gte: now, $lte: nextWeek}
            }).populate('category', 'name color').sort({dueDate: 1}).limit(5)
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