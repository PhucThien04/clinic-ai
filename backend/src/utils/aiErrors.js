const {fail}=require('./managementUtils');
const messages={503:'Chưa cấu hình AI_API_KEY cho dịch vụ AI.',502:'Không thể nhận phản hồi hợp lệ từ nhà cung cấp AI.'};
async function rejectAIResponse(response){
  if(!response.ok){
    const status=response.status===503?503:502;
    let message=messages[status];
    // Chỉ chuyển tiếp câu chuẩn và mã thuộc allowlist; không tin raw detail upstream.
    if(response.status===502||response.status===503){
      try{
        const reader=response.body.getReader();const parts=[];let size=0;
        try{for(;;){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>2048){await reader.cancel();break;}parts.push(value);}}
        finally{reader.releaseLock();}
        if(size<=2048){
          const detail=JSON.parse(Buffer.concat(parts).toString('utf8')).detail;
          const safe502=/^Không thể nhận phản hồi hợp lệ từ nhà cung cấp AI(?: \((?:HTTP [45][0-9]{2}(?: - [A-Z0-9_]{1,40})?|timeout|invalid_response|connection_error)\))?\.$/;
          if(typeof detail==='string'&&((status===502&&safe502.test(detail))||(status===503&&detail===messages[503])))message=detail;
        }
      }catch{/* Không chuyển tiếp body lỗi hoặc dữ liệu không hợp lệ. */}
    }
    const error=new Error(message);
    error.aiStatus=response.status===503?503:502;
    throw error;
  }
}
function forwardAIError(error){
  const status=error?.aiStatus===503?503:502;
  const reason=['TimeoutError','AbortError'].includes(error?.name)?'timeout':error instanceof TypeError?'connection_error':'invalid_response';
  fail(status,error?.aiStatus===status?error.message:`Không thể nhận phản hồi hợp lệ từ nhà cung cấp AI (${reason}).`);
}
module.exports={rejectAIResponse,forwardAIError};
