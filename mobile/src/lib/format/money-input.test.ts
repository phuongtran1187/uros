import {
  cleanMoneyInput,
  currencyAffix,
  moneyInputText,
  numberMarks,
  parseMoneyInput,
} from './money-input';

describe('numberMarks', () => {
  it('uses . to group and , for decimals in Vietnamese, the reverse in English', () => {
    expect(numberMarks('vi')).toEqual({ group: '.', decimal: ',' });
    expect(numberMarks('en')).toEqual({ group: ',', decimal: '.' });
  });
});

describe('parseMoneyInput', () => {
  it('reads VND as whole đồng, ignoring grouping and any decimal part', () => {
    expect(parseMoneyInput('1.250.000', 'VND', 'vi')).toBe(1250000);
    expect(parseMoneyInput('1250000', 'VND', 'vi')).toBe(1250000);
    expect(parseMoneyInput('1,250,000', 'VND', 'en')).toBe(1250000);
  });

  it('reads two-decimal currencies into cents', () => {
    expect(parseMoneyInput('12.5', 'USD', 'en')).toBe(1250);
    expect(parseMoneyInput('12,50', 'USD', 'vi')).toBe(1250);
    expect(parseMoneyInput('1,234.56', 'USD', 'en')).toBe(123456);
    expect(parseMoneyInput('.5', 'USD', 'en')).toBe(50);
  });

  it('drops fraction digits beyond the currency minor unit', () => {
    expect(parseMoneyInput('1.999', 'USD', 'en')).toBe(199);
  });

  it('returns null for empty or digit-free text', () => {
    expect(parseMoneyInput('', 'VND', 'vi')).toBeNull();
    expect(parseMoneyInput('₫ ', 'VND', 'vi')).toBeNull();
  });

  it('returns null when the amount cannot be held exactly', () => {
    expect(parseMoneyInput('99999999999999999999', 'VND', 'vi')).toBeNull();
  });

  it('never returns a float', () => {
    for (const text of ['0.1', '0.2', '19.99', '1,000.01']) {
      expect(Number.isInteger(parseMoneyInput(text, 'USD', 'en'))).toBe(true);
    }
  });
});

describe('cleanMoneyInput', () => {
  it('groups as you type', () => {
    expect(cleanMoneyInput('1250000', 'VND', 'vi')).toBe('1.250.000');
    expect(cleanMoneyInput('1234.5', 'USD', 'en')).toBe('1,234.5');
  });

  it('keeps a trailing decimal mark and a partial fraction', () => {
    expect(cleanMoneyInput('12,', 'USD', 'vi')).toBe('12,');
    expect(cleanMoneyInput(',', 'USD', 'vi')).toBe('0,');
  });

  it('has no decimal mark for VND', () => {
    expect(cleanMoneyInput('12,5', 'VND', 'vi')).toBe('125');
  });

  it('strips leading zeros and junk', () => {
    expect(cleanMoneyInput('00012a', 'VND', 'vi')).toBe('12');
  });
});

describe('round trip', () => {
  it.each([
    [0, 'VND', 'vi'],
    [85000, 'VND', 'vi'],
    [1250000, 'VND', 'en'],
    [5, 'USD', 'en'],
    [123456, 'USD', 'vi'],
    [100, 'EUR', 'vi'],
  ] as const)('%d %s (%s) survives text and back', (minor, currency, locale) => {
    const text = moneyInputText(minor, currency, locale);
    expect(parseMoneyInput(text, currency, locale)).toBe(minor);
    expect(cleanMoneyInput(text, currency, locale)).toBe(text);
  });

  it('shows all minor digits at rest', () => {
    expect(moneyInputText(5, 'USD', 'en')).toBe('0.05');
    expect(moneyInputText(1250000, 'VND', 'vi')).toBe('1.250.000');
    expect(moneyInputText(null, 'VND', 'vi')).toBe('');
  });

  it('refuses fractional or negative minor units', () => {
    expect(() => moneyInputText(1.5, 'USD', 'en')).toThrow();
    expect(() => moneyInputText(-1, 'USD', 'en')).toThrow();
  });
});

describe('currencyAffix', () => {
  it('puts ₫ after the amount in Vietnamese and $ before in English', () => {
    expect(currencyAffix('VND', 'vi')).toEqual({ symbol: '₫', after: true });
    expect(currencyAffix('USD', 'en')).toEqual({ symbol: '$', after: false });
  });
});
