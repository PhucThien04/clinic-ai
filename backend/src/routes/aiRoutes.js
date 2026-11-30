const router=require('express').Router();
const {verifyToken,requireRoles}=require('../middlewares/authMiddleware');
const controller=require('../controllers/aiController');
const {triageAccess}=require('../middlewares/triageAccess');
// Triage có JWT tùy chọn, phải đăng ký trước guard của các endpoint lâm sàng.
router.post('/triage',triageAccess,controller.triage);
router.use(verifyToken);
router.post('/care-guide',requireRoles('Bác sĩ','Bệnh nhân','Admin','Chủ phòng khám'),controller.careGuide);
router.get('/results',requireRoles('Bác sĩ','Y tá','Admin','Chủ phòng khám'),controller.getAIResults);
router.post('/results',requireRoles('Bác sĩ','Admin','Chủ phòng khám'),controller.saveAIResult);
router.post('/analyze',requireRoles('Bác sĩ','Admin','Chủ phòng khám'),controller.analyzePatientExam);
module.exports=router;
