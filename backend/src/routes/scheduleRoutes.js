const express = require('express');
const router = express.Router();
const scheduleController = require('../controllers/scheduleController');
const { verifyToken, requireRoles } = require('../middlewares/authMiddleware');
const manage = [verifyToken, requireRoles('Nhân viên', 'Admin', 'Chủ phòng khám')];
router.get('/mine',verifyToken,requireRoles('Bác sĩ'),scheduleController.getMySchedules);
router.get('/manage',...manage,scheduleController.getManagedSchedules);
router.post('/:id/change-request',verifyToken,requireRoles('Bác sĩ'),scheduleController.requestChange);
router.delete('/:id/change-request',verifyToken,requireRoles('Bác sĩ'),scheduleController.cancelChange);
router.put('/:id/change-request/resolve',...manage,scheduleController.resolveChange);
router.get('/resources', ...manage, scheduleController.getResources);
router.put('/:id', ...manage, scheduleController.updateSchedule);

// POST /api/schedules - Tạo ca làm việc mới
router.post('/', ...manage, scheduleController.createSchedule);

// GET /api/schedules - Lấy danh sách lịch làm việc
router.get('/',(req,res,next)=>req.header('Authorization')?verifyToken(req,res,next):next(),scheduleController.getSchedules);

module.exports = router;
