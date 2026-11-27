const express = require('express');
const { body, param } = require('express-validator');
const departmentController = require('../controllers/departmentController');
const { validate } = require('../middleware/validate');

const router = express.Router();

const idParam = [param('id').isInt({ min: 1 }).withMessage('Invalid department id')];

const departmentBody = [
  body('department_name')
    .trim()
    .notEmpty()
    .withMessage('Department name is required')
    .isLength({ max: 100 })
    .withMessage('Department name must be at most 100 characters'),
  body('description')
    .optional({ nullable: true })
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Description must be at most 1000 characters'),
];

router.get('/', departmentController.listDepartments);
router.get('/:id', idParam, validate, departmentController.getDepartment);
router.post('/', departmentBody, validate, departmentController.createDepartment);
router.put('/:id', [...idParam, ...departmentBody], validate, departmentController.updateDepartment);
router.delete('/:id', idParam, validate, departmentController.deleteDepartment);

module.exports = router;
