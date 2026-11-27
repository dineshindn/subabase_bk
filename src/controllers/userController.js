const userService = require('../services/userService');

async function listUsers(req, res, next) {
  try {
    const result = await userService.getUsers(req.query);
    res.json({ success: true, ...result });
  } catch (err) {
    next(err);
  }
}

async function getUser(req, res, next) {
  try {
    const data = await userService.getUserById(req.params.id);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

async function createUser(req, res, next) {
  try {
    const data = await userService.createUser(req.body);
    res.status(201).json({ success: true, message: 'User created', data });
  } catch (err) {
    next(err);
  }
}

async function updateUser(req, res, next) {
  try {
    const data = await userService.updateUser(req.params.id, req.body);
    res.json({ success: true, message: 'User updated', data });
  } catch (err) {
    next(err);
  }
}

async function deleteUser(req, res, next) {
  try {
    const data = await userService.deleteUser(req.params.id);
    res.json({ success: true, message: 'User deleted', data });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listUsers,
  getUser,
  createUser,
  updateUser,
  deleteUser,
};
