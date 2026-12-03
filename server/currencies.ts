export interface CurrencyMeta {
  code: string;
  nameZh: string;
  nameEn: string;
  symbol: string;
  flagCode: string;
  decimals: number;
  ecbSupported: boolean;
  defaultPinned?: boolean;
}

export const CURRENCIES: readonly CurrencyMeta[] = [
  { code: 'USD', nameZh: '美元', nameEn: 'US Dollar', symbol: '$', flagCode: 'us', decimals: 2, ecbSupported: true, defaultPinned: true },
  { code: 'CNY', nameZh: '人民币', nameEn: 'Chinese Yuan', symbol: '¥', flagCode: 'cn', decimals: 2, ecbSupported: true, defaultPinned: true },
  { code: 'EUR', nameZh: '欧元', nameEn: 'Euro', symbol: '€', flagCode: 'eu', decimals: 2, ecbSupported: true, defaultPinned: true },
  { code: 'JPY', nameZh: '日元', nameEn: 'Japanese Yen', symbol: '¥', flagCode: 'jp', decimals: 0, ecbSupported: true, defaultPinned: true },
  { code: 'GBP', nameZh: '英镑', nameEn: 'British Pound', symbol: '£', flagCode: 'gb', decimals: 2, ecbSupported: true, defaultPinned: true },
  { code: 'HKD', nameZh: '港币', nameEn: 'Hong Kong Dollar', symbol: 'HK$', flagCode: 'hk', decimals: 2, ecbSupported: true, defaultPinned: true },
  { code: 'TWD', nameZh: '新台币', nameEn: 'New Taiwan Dollar', symbol: 'NT$', flagCode: 'tw', decimals: 2, ecbSupported: false },
  { code: 'AUD', nameZh: '澳元', nameEn: 'Australian Dollar', symbol: 'A$', flagCode: 'au', decimals: 2, ecbSupported: true },
  { code: 'CAD', nameZh: '加元', nameEn: 'Canadian Dollar', symbol: 'C$', flagCode: 'ca', decimals: 2, ecbSupported: true },
  { code: 'CHF', nameZh: '瑞士法郎', nameEn: 'Swiss Franc', symbol: 'CHF', flagCode: 'ch', decimals: 2, ecbSupported: true },
  { code: 'SGD', nameZh: '新加坡元', nameEn: 'Singapore Dollar', symbol: 'S$', flagCode: 'sg', decimals: 2, ecbSupported: true },
  { code: 'KRW', nameZh: '韩元', nameEn: 'South Korean Won', symbol: '₩', flagCode: 'kr', decimals: 0, ecbSupported: true },
  { code: 'NZD', nameZh: '新西兰元', nameEn: 'New Zealand Dollar', symbol: 'NZ$', flagCode: 'nz', decimals: 2, ecbSupported: true },
  { code: 'THB', nameZh: '泰铢', nameEn: 'Thai Baht', symbol: '฿', flagCode: 'th', decimals: 2, ecbSupported: true },
  { code: 'MYR', nameZh: '马来西亚林吉特', nameEn: 'Malaysian Ringgit', symbol: 'RM', flagCode: 'my', decimals: 2, ecbSupported: true },
  { code: 'VND', nameZh: '越南盾', nameEn: 'Vietnamese Dong', symbol: '₫', flagCode: 'vn', decimals: 0, ecbSupported: false },
  { code: 'IDR', nameZh: '印尼盾', nameEn: 'Indonesian Rupiah', symbol: 'Rp', flagCode: 'id', decimals: 0, ecbSupported: true },
  { code: 'PHP', nameZh: '菲律宾比索', nameEn: 'Philippine Peso', symbol: '₱', flagCode: 'ph', decimals: 2, ecbSupported: true },
  { code: 'INR', nameZh: '印度卢比', nameEn: 'Indian Rupee', symbol: '₹', flagCode: 'in', decimals: 2, ecbSupported: true },
  { code: 'MOP', nameZh: '澳门元', nameEn: 'Macanese Pataca', symbol: 'MOP$', flagCode: 'mo', decimals: 2, ecbSupported: false },
  { code: 'AED', nameZh: '阿联酋迪拉姆', nameEn: 'UAE Dirham', symbol: 'د.إ', flagCode: 'ae', decimals: 2, ecbSupported: false },
  { code: 'SAR', nameZh: '沙特里亚尔', nameEn: 'Saudi Riyal', symbol: '﷼', flagCode: 'sa', decimals: 2, ecbSupported: false },
  { code: 'SEK', nameZh: '瑞典克朗', nameEn: 'Swedish Krona', symbol: 'kr', flagCode: 'se', decimals: 2, ecbSupported: true },
  { code: 'NOK', nameZh: '挪威克朗', nameEn: 'Norwegian Krone', symbol: 'kr', flagCode: 'no', decimals: 2, ecbSupported: true },
  { code: 'DKK', nameZh: '丹麦克朗', nameEn: 'Danish Krone', symbol: 'kr', flagCode: 'dk', decimals: 2, ecbSupported: true },
  { code: 'PLN', nameZh: '波兰兹罗提', nameEn: 'Polish Zloty', symbol: 'zł', flagCode: 'pl', decimals: 2, ecbSupported: true },
  { code: 'CZK', nameZh: '捷克克朗', nameEn: 'Czech Koruna', symbol: 'Kč', flagCode: 'cz', decimals: 2, ecbSupported: true },
  { code: 'HUF', nameZh: '匈牙利福林', nameEn: 'Hungarian Forint', symbol: 'Ft', flagCode: 'hu', decimals: 0, ecbSupported: true },
  { code: 'TRY', nameZh: '土耳其里拉', nameEn: 'Turkish Lira', symbol: '₺', flagCode: 'tr', decimals: 2, ecbSupported: true },
  { code: 'ZAR', nameZh: '南非兰特', nameEn: 'South African Rand', symbol: 'R', flagCode: 'za', decimals: 2, ecbSupported: true },
  { code: 'BRL', nameZh: '巴西雷亚尔', nameEn: 'Brazilian Real', symbol: 'R$', flagCode: 'br', decimals: 2, ecbSupported: true },
  { code: 'MXN', nameZh: '墨西哥比索', nameEn: 'Mexican Peso', symbol: 'MX$', flagCode: 'mx', decimals: 2, ecbSupported: true },
  { code: 'ILS', nameZh: '以色列新谢克尔', nameEn: 'Israeli New Shekel', symbol: '₪', flagCode: 'il', decimals: 2, ecbSupported: true },
  { code: 'RUB', nameZh: '俄罗斯卢布', nameEn: 'Russian Ruble', symbol: '₽', flagCode: 'ru', decimals: 2, ecbSupported: false },
  { code: 'RON', nameZh: '罗马尼亚列伊', nameEn: 'Romanian Leu', symbol: 'lei', flagCode: 'ro', decimals: 2, ecbSupported: true },
  { code: 'ISK', nameZh: '冰岛克朗', nameEn: 'Icelandic Krona', symbol: 'kr', flagCode: 'is', decimals: 0, ecbSupported: true },
] as const;

export const CURRENCY_MAP = new Map<string, CurrencyMeta>(
  CURRENCIES.map((c) => [c.code, c]),
);

export function getCurrencyMeta(code: string): CurrencyMeta | undefined {
  return CURRENCY_MAP.get(code.toUpperCase());
}
