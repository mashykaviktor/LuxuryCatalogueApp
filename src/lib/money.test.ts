import { formatPrice } from './money';

test('formats a whole-pound amount without decimals', () => {
  expect(formatPrice(189000)).toBe('£1,890');
});

test('formats an amount with a pence remainder', () => {
  expect(formatPrice(1999)).toBe('£19.99');
});

test('adds a thousands separator', () => {
  expect(formatPrice(420000)).toBe('£4,200');
});

test('formats zero pence as a whole amount', () => {
  expect(formatPrice(0)).toBe('£0');
});
