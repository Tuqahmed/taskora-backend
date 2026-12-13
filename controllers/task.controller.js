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

module.exports = {
    createTask
}