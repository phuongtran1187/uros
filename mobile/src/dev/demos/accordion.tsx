import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Text } from '@/components/ui/text';

import { Demo } from '../preview-screen';

export function AccordionDemo() {
  return (
    <>
      <Demo label="Single, FAQ" className="block">
        <Accordion type="single" collapsible defaultValue="sync" className="w-full">
          <AccordionItem value="sync">
            <AccordionTrigger>
              <Text>Dữ liệu của tôi được đồng bộ như thế nào?</Text>
            </AccordionTrigger>
            <AccordionContent>
              <Text>
                Mọi thay đổi được ghi vào kho dữ liệu của bạn trước, sau đó các thiết bị khác nhận
                bản cập nhật ở lần mở ứng dụng kế tiếp.
              </Text>
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="export">
            <AccordionTrigger>
              <Text>
                Làm sao để xuất toàn bộ giao dịch ra tệp để đối chiếu với sao kê ngân hàng?
              </Text>
            </AccordionTrigger>
            <AccordionContent>
              <Text>Vào Cài đặt, chọn Xuất dữ liệu, rồi chọn khoảng thời gian cần đối chiếu.</Text>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </Demo>
      <Demo label="Multiple" className="block">
        <Accordion type="multiple" className="w-full">
          <AccordionItem value="a">
            <AccordionTrigger>
              <Text>Ngân sách</Text>
            </AccordionTrigger>
            <AccordionContent>
              <Text>Đặt hạn mức theo danh mục và nhận cảnh báo khi vượt 80%.</Text>
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="b">
            <AccordionTrigger>
              <Text>Đăng ký định kỳ</Text>
            </AccordionTrigger>
            <AccordionContent>
              <Text>Theo dõi ngày gia hạn và ghi nhận từng kỳ thanh toán.</Text>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </Demo>
    </>
  );
}
