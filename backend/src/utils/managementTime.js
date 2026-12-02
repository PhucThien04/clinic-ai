const {fail}=require('./managementUtils');

// Các timestamp đầu vào đã qua kiểm tra ngày/giờ; luôn diễn giải theo giờ Việt Nam.
const vietnamTimestamp=value=>Date.parse(`${value}+07:00`);

exports.validateScheduleStart=(day,start,now=Date.now())=>{
  if(vietnamTimestamp(`${day}T${start}`)<=now)fail(400,'Không thể tạo hoặc chuyển ca làm việc sang ngày/giờ trong quá khứ.');
};

exports.validateEventTime=(start,end,previousStart,updating,now=Date.now())=>{
  if((start&&!end)||(!start&&end)||(start&&end&&start>=end))fail(400,'Thời điểm bắt đầu sự kiện phải trước thời điểm kết thúc.');
  if(start&&(!updating||start!==previousStart)&&vietnamTimestamp(start)<now)fail(400,'Thời gian bắt đầu sự kiện không được ở trong quá khứ.');
};
