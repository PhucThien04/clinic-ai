const {handle}=require('../utils/managementUtils');
const {getOverview}=require('../services/overviewService');
exports.getOverview=handle(async(req,res)=>{res.set('Cache-Control','no-store');res.json(await getOverview(req.user));});
