const express = require('express');
const router = express.Router();
const adminController = require('../controllers/admin.controller');

router.get('/dashboard', adminController.getDashboard);
router.get('/service-status', adminController.getServiceStatus);
router.get('/users', adminController.getUsers);
router.put('/users/:id/status', adminController.updateUserStatus);
router.put('/users/:id/role', adminController.updateUserRole);
router.put('/users/:id/password', adminController.updateUserPassword);
router.get('/audit-logs', adminController.getAuditLogs);
router.get('/taxonomies', adminController.getTaxonomies);
router.post('/taxonomies', adminController.createTaxonomy);
router.put('/taxonomies/:id', adminController.updateTaxonomy);

module.exports = router;
