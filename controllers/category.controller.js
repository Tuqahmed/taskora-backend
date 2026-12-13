const Category = require('../models/Category')
const Task = require('../models/Task')

async function createCategory(req,res) {
    try {
        const {name, color} = req.body

        if (!name) {
            return res.status(400).json({message:'Category name is required'})
        }

        const category = await Category.create({
            name,
            color,
            user: req.user._id
        })

        res.status(201).json(category)
    } catch (err) {
        return res.status(500).json({message: err.message})
    }
}

async function getCategories(req,res) {
    try {
        const categories = await Category.find({user: req.user._id}).sort({
            createdAt: -1
        })

        res.json(categories)
    } catch (err) {
        return res.status(500).json({message: err.message})
    }
}

async function updateCategory(req,res) {
    try {
        const category = await Category.findOneAndUpdate(
            {_id: req.params.id, user: req.user._id},
            {name: req.body.name, color: req.body.color},
            {new: true, runValidators: true}
        )

        if(!category){
            return res.status(404).json({message: 'category not found'})
        }

        res.json(category)
    } catch (err) {
        return res.status(500).json({message: err.message})
    }
}

async function deleteCategory(req,res) {
    try {
        const category = await Category.findOneAndDelete({
            _id: req.params.id, 
            user: req.user._id
        })

        if(!category){
            return res.status(404).json({message: 'category not found'})
        }

        await Task.updateMany(
            {category: category._id},
            {$unset: {category: ""}}
        )

        res.json({message: 'category deleted'})
    } catch (err) {
        return res.status(500).json({message: err.message})
    }
}

module.exports = {
    createCategory,
    getCategories,
    updateCategory,
    deleteCategory
}