const router=require('express').Router();
const {verifyToken,requireRoles}=require('../middlewares/authMiddleware');
const {getOverview}=require('../controllers/overviewController');
router.get('/',verifyToken,requireRoles('Bác sĩ','Y tá','Nhân viên','Admin','Chủ phòng khám'),getOverview);
module.exports=router;
