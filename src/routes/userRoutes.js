const express = require('express');
const { body, param, query } = require('express-validator');
const userController = require('../controllers/userController');
const { validate } = require('../middleware/validate');

const router = express.Router();

const idParam = [param('id').isInt({ min: 1 }).withMessage('Invalid user id')];

const userBody = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Name is required')
    .isLength({ max: 100 })
    .withMessage('Name must be at most 100 characters'),
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Email must be valid')
    .isLength({ max: 150 })
    .withMessage('Email must be at most 150 characters'),
  body('department_id')
    .notEmpty()
    .withMessage('Department is required')
    .isInt({ min: 1 })
    .withMessage('Department id must be a positive integer'),
];

const listQuery = [
  query('search').optional().trim().isLength({ max: 100 }),
  query('department_id').optional().isInt({ min: 1 }),
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
];

router.get('/', listQuery, validate, userController.listUsers);
router.get('/:id', idParam, validate, userController.getUser);
router.post('/', userBody, validate, userController.createUser);
router.put('/:id', [...idParam, ...userBody], validate, userController.updateUser);
router.delete('/:id', idParam, validate, userController.deleteUser);

module.exports = router;
