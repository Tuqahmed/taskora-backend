const router = require('express').Router()
const verifyToken = require('../middleware/verifyToken')
const categoryController = require('../controllers/category.controller')

router.get('/', verifyToken, categoryController.getCategories)
router.post('/', verifyToken, categoryController.createCategory)
router.put('/:id', verifyToken, categoryController.updateCategory)
router.delete('/:id', verifyToken, categoryController.deleteCategory)

module.exports = router