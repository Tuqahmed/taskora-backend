const router = require('express').Router()
const verifyToken = require('../middleware/verifyToken')
const workspaceController = require('../controllers/workspace.controller')
const { requireMember, requireOwner } = require('../middleware/workspace')

router.get('/', verifyToken, workspaceController.getWorkspaces)
router.post('/', verifyToken, workspaceController.createWorkspace)
router.get('/:id', verifyToken, requireMember, workspaceController.getWorkspaceById)
router.put('/:id', verifyToken, requireMember, requireOwner, workspaceController.updateWorkspace)
router.delete('/:id', verifyToken, requireMember, requireOwner, workspaceController.deleteWorkspace)
router.post('/:id/members', verifyToken, requireMember, requireOwner, workspaceController.addMember)
router.delete('/:id/members/:userId', verifyToken, requireMember, workspaceController.removeMember)

module.exports = router