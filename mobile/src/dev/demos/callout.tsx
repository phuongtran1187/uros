import { Callout } from '@/components/patterns/callout';

import { Demo } from '../preview-screen';

export function CalloutDemo() {
  return (
    <>
      <Demo label="Tones" className="flex-col">
        <Callout
          tone="info"
          title="Mẹo"
          body="Vuốt sang trái trên một giao dịch để sửa hoặc xoá."
        />
        <Callout
          tone="warning"
          title="Ăn uống đã dùng 92% ngân sách"
          body="Còn 2 ngày trong tháng."
        />
        <Callout
          tone="loss"
          title="Không đồng bộ được"
          body="Máy chủ ở nhà đang tắt. Dữ liệu hiển thị có thể đã cũ."
        />
        <Callout tone="gain" body="Bạn đã đạt mục tiêu tiết kiệm tháng này." />
        <Callout
          tone="brand"
          title="Gợi ý"
          body="Buổi sáng bạn thường hoàn thành việc ưu tiên cao nhanh hơn."
        />
        <Callout tone="neutral" body="Không có tiêu đề, chỉ có nội dung." icon="clock" />
      </Demo>
      <Demo label="Long text" className="flex-col">
        <Callout
          tone="warning"
          title="Thẻ tín dụng Visa sắp đến hạn thanh toán và số dư hiện tại cao hơn hạn mức bạn đặt"
          body="Hãy thanh toán trước ngày 05/01 để tránh phí trả chậm. Nếu bạn đã thanh toán qua ứng dụng ngân hàng, hãy ghi nhận khoản chuyển để số dư được cập nhật."
        />
      </Demo>
    </>
  );
}
