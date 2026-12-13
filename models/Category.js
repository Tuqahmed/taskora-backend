const mongoose = require('mongoose')

const categorySchema = new mongoose.Schema({
    name : {
        type: String,
        required: true,
        trim: true
    },
    color: {
        type: String,
        default: '#c9a0a0'
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }
}, {timestamps: true})

const Category = mongoose.model('Category', categorySchema)

module.exports = Category