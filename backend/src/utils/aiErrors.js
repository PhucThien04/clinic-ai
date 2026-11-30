const {fail}=require('./managementUtils');
const messages={503:'Chưa cấu hình AI_API_KEY cho dịch vụ AI.',502:'Không thể nhận phản hồi hợp lệ từ nhà cung cấp AI.'};
function rejectAIResponse(response){
  if(!response.ok){
    const error=new Error(messages[response.status===503?503:502]);
    error.aiStatus=response.status===503?503:502;
    throw error;
  }
}
function forwardAIError(error){
  const status=error?.aiStatus===503?503:502;
  fail(status,messages[status]);
}
module.exports={rejectAIResponse,forwardAIError};
