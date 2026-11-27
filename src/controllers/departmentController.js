const departmentService = require('../services/departmentService');

async function listDepartments(req, res, next) {
  try {
    const data = await departmentService.getAllDepartments();
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

async function getDepartment(req, res, next) {
  try {
    const data = await departmentService.getDepartmentById(req.params.id);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

async function createDepartment(req, res, next) {
  try {
    const data = await departmentService.createDepartment(req.body);
    res.status(201).json({ success: true, message: 'Department created', data });
  } catch (err) {
    next(err);
  }
}

async function updateDepartment(req, res, next) {
  try {
    const data = await departmentService.updateDepartment(req.params.id, req.body);
    res.json({ success: true, message: 'Department updated', data });
  } catch (err) {
    next(err);
  }
}

async function deleteDepartment(req, res, next) {
  try {
    const data = await departmentService.deleteDepartment(req.params.id);
    res.json({ success: true, message: 'Department deleted', data });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listDepartments,
  getDepartment,
  createDepartment,
  updateDepartment,
  deleteDepartment,
};
