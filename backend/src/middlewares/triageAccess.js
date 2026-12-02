const {verifyToken, requireRoles} = require('./authMiddleware');
const windows = new Map();
exports.triageAccess = (req, res, next) => {
  const now = Date.now();
  for (const [key, value] of windows) if (now - value.start > 60000) windows.delete(key);
  const key = req.ip; const window = windows.get(key) || {start: now, count: 0};
  if (window.count >= 12 || (!windows.has(key) && windows.size >= 1000)) return res.status(429).json({error: 'Bạn thao tác quá nhanh. Vui lòng thử lại sau một phút.'});
  window.count++; windows.set(key, window);
  if (!req.header('Authorization')) return next();
  return verifyToken(req, res, () => requireRoles('Bệnh nhân','Admin','Chủ phòng khám')(req, res, next));
};
