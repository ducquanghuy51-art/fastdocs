export interface VietQrConfig {
  bankId: string;
  accountNo: string;
  accountName: string;
  template: string;
}

export function getVietQrConfig(): VietQrConfig {
  return {
    bankId: process.env.VIETQR_BANK_ID || "MB",
    accountNo: process.env.VIETQR_ACCOUNT_NO || "0123456789",
    accountName: process.env.VIETQR_ACCOUNT_NAME || "FASTDOCS EDUCATION",
    template: process.env.VIETQR_TEMPLATE || "compact2",
  };
}

/**
 * Build standard Napas VietQR image URL for bank transfer
 * Tạo URL ảnh mã VietQR chuẩn Napas kèm số tiền và nội dung mã đơn FDxxxxxx
 */
export function buildVietQrUrl(params: {
  amountVnd: number;
  orderCode: string;
  config?: VietQrConfig;
}): string {
  const cfg = params.config ?? getVietQrConfig();
  const amount = Math.max(0, Math.round(params.amountVnd));
  const addInfo = encodeURIComponent(params.orderCode);
  const accountName = encodeURIComponent(cfg.accountName);

  return `https://img.vietqr.io/image/${cfg.bankId}-${cfg.accountNo}-${cfg.template}.png?amount=${amount}&addInfo=${addInfo}&accountName=${accountName}`;
}
