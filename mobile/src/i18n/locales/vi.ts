import type { Translations } from './en';

/**
 * Typed against Translations: adding a key to en.ts and forgetting it here is
 * a compile error.
 *
 * Vietnamese uses sentence case naturally, which matches the design system's
 * "Title Case Is Forbidden" rule without special handling.
 */
export const vi: Translations = {
  common: {
    save: 'Lưu',
    cancel: 'Huỷ',
    delete: 'Xoá',
    edit: 'Sửa',
    add: 'Thêm',
    done: 'Xong',
    back: 'Quay lại',
    retry: 'Thử lại',
    loading: 'Đang tải',
    search: 'Tìm kiếm',
    viewAll: 'Xem tất cả',
    empty: 'Chưa có gì ở đây',
  },
  nav: {
    home: 'Trang chủ',
    finance: 'Tài chính',
    work: 'Công việc',
    learning: 'Học tập',
    profile: 'Cá nhân',
  },
  finance: {
    balance: 'Số dư',
    accounts: 'Tài khoản',
    transactions: 'Giao dịch',
    income: 'Thu nhập',
    expense: 'Chi tiêu',
    budget: 'Ngân sách',
    thisMonth: 'Tháng này',
    // Vietnamese has a single plural form; both keys carry the same text.
    transactionCount_one: '{{count}} giao dịch',
    transactionCount_other: '{{count}} giao dịch',
    budgetUsed: 'Bạn đã chi {{spent}} trong ngân sách {{category}} {{total}}.',
    spendingBelow: 'Chi tiêu tháng này thấp hơn tháng trước {{percent}}.',
  },
  settings: {
    appearance: 'Giao diện',
    theme: 'Chủ đề',
    dark: 'Tối',
    light: 'Sáng',
    density: 'Mật độ',
    comfortable: 'Thoáng',
    compact: 'Gọn',
    language: 'Ngôn ngữ',
  },
  errors: {
    offline: 'Không có kết nối. Kiểm tra mạng và thử lại.',
    generic: 'Đã có lỗi xảy ra. Thử lại.',
    cardExpired: 'Thẻ đã hết hạn. Thêm phương thức thanh toán mới để tiếp tục.',
  },
};
