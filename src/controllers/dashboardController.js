const dashboardService = require('../services/dashboardService');

async function getStats(req, res, next) {
  try {
    const data = await dashboardService.getStats();
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

module.exports = { getStats };
