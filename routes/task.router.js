const router = require('express').Router()
const verifyToken = require('../middleware/verifyToken')
const taskController = require('../controllers/task.controller')

router.get('/', verifyToken, taskController.getTasks)
router.post('/', verifyToken, taskController.createTask)
router.get('/stats', verifyToken, taskController.getTaskStats)
router.get('/:id', verifyToken, taskController.getTaskById)
router.put('/:id', verifyToken, taskController.updateTask)
router.delete('/:id', verifyToken, taskController.deleteTask)

module.exports = router