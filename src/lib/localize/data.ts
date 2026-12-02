export interface LocalizeItem {
  label: string
  name?: string
  value: string
  flag?: string
  countryCode?: string
}

export const LANGUAGES: LocalizeItem[] = [
  { label: 'ID', name: 'Indonesia', value: 'id', countryCode: 'id' },
  { label: 'EN', name: 'English', value: 'en', countryCode: 'gb' },
  { label: 'JP', name: '日本語 (Japanese)', value: 'jp', countryCode: 'jp' },
  { label: 'KR', name: '한국어 (Korean)', value: 'kr', countryCode: 'kr' },
  { label: 'CN', name: '中文 (Chinese)', value: 'cn', countryCode: 'cn' },
  { label: 'MY', name: 'Bahasa Melayu', value: 'my', countryCode: 'my' },
  { label: 'SG', name: 'Singapore', value: 'sg', countryCode: 'sg' },
  { label: 'PH', name: 'Filipino', value: 'ph', countryCode: 'ph' },
  { label: 'TH', name: 'ภาษาไทย (Thai)', value: 'th', countryCode: 'th' },
  { label: 'VN', name: 'Tiếng Việt', value: 'vn', countryCode: 'vn' },
  { label: 'SA', name: 'العربية (Arabic)', value: 'sa', countryCode: 'sa' },
  { label: 'FR', name: 'Français', value: 'fr', countryCode: 'fr' },
  { label: 'DE', name: 'Deutsch', value: 'de', countryCode: 'de' },
  { label: 'ES', name: 'Español', value: 'es', countryCode: 'es' },
  { label: 'IT', name: 'Italiano', value: 'it', countryCode: 'it' },
  { label: 'NL', name: 'Nederlands', value: 'nl', countryCode: 'nl' },
  { label: 'RU', name: 'Русский (Russian)', value: 'ru', countryCode: 'ru' }
]

export const CURRENCIES: LocalizeItem[] = [
  { label: 'IDR', name: 'Indonesian Rupiah', value: 'idr', flag: 'Rp' },
  { label: 'USD', name: 'US Dollar', value: 'usd', flag: '$' },
  { label: 'EUR', name: 'Euro', value: 'eur', flag: '€' },
  { label: 'JPY', name: 'Japanese Yen', value: 'jpy', flag: '¥' },
  { label: 'KRW', name: 'South Korean Won', value: 'krw', flag: '₩' },
  { label: 'CNY', name: 'Chinese Yuan', value: 'cny', flag: '¥' },
  { label: 'MYR', name: 'Malaysian Ringgit', value: 'myr', flag: 'RM' },
  { label: 'SGD', name: 'Singapore Dollar', value: 'sgd', flag: 'S$' },
  { label: 'PHP', name: 'Philippine Peso', value: 'php', flag: '₱' },
  { label: 'THB', name: 'Thai Baht', value: 'thb', flag: '฿' },
  { label: 'VND', name: 'Vietnamese Dong', value: 'vnd', flag: '₫' },
  { label: 'SAR', name: 'Saudi Riyal', value: 'sar', flag: '﷼' },
  { label: 'GBP', name: 'British Pound', value: 'gbp', flag: '£' },
  { label: 'AUD', name: 'Australian Dollar', value: 'aud', flag: 'A$' },
  { label: 'CAD', name: 'Canadian Dollar', value: 'cad', flag: 'C$' }
]
