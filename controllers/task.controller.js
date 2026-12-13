const Task = require('../models/Task')
const Category = require('../models/Category')

async function createTask(req,res) {
    try {
        const {title, description, priority, status, dueDate, category} = req.body

        if (!title) {
            return res.status(400).json({message:'Task title is required'})
        }

        if(category){
            const mine = await Category.findOne({
                _id: category,
                user: req.user._id
            })
            if(!mine){
                return res.status(400).json({message:'Invalid category'})
            }
        }

        const task = await Task.create({
            title,
            description,
            priority,
            status,
            dueDate,
            category,
            createdBy: req.user._id
        })

        res.status(201).json(task)
    } catch (err) {
        return res.status(500).json({message: err.message})
    }
}

async function getTasks(req,res) {
    try {
        const {search, status, priority, category} = req.query
        const filter = {createdBy: req.user._id}

        if (search){
            filter.title = {$regex: search, $options: "i"}
        }

        if(status) filter.status = status
        if(priority) filter.priority = priority
        if(category) filter.category = category

        const tasks = await Task.find(filter).populate("category", "name color").sort({createdAt: -1})

        res.json(tasks)
    } catch (err) {
        return res.status(500).json({message: err.message})
    }
}

async function getTaskById(req,res) {
    try {
        const task = await Task.findOne({
            _id: req.params.id,
            createdBy: req.params._id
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

module.exports = {
    createTask, 
    getTasks,
    getTaskById,
    updateTask,
    deleteTask
}