import { createCatalogueApi, NotFoundError } from './client';
import { fixtures } from './fixtures';

test('getProducts with no category returns everything', async () => {
  const api = createCatalogueApi({ latencyMs: 0 });
  const products = await api.getProducts();
  expect(products).toHaveLength(fixtures.length);
});

test('getProducts filters by category', async () => {
  const api = createCatalogueApi({ latencyMs: 0 });
  const watches = await api.getProducts('watches');
  expect(watches.length).toBeGreaterThan(0);
  expect(watches.every((product) => product.category === 'watches')).toBe(true);
});

test('getProduct returns the matching product', async () => {
  const api = createCatalogueApi({ latencyMs: 0 });
  const product = await api.getProduct(fixtures[0]!.id);
  expect(product.id).toBe(fixtures[0]!.id);
});

test('getProduct throws NotFoundError for an unknown id', async () => {
  const api = createCatalogueApi({ latencyMs: 0 });
  await expect(api.getProduct('does-not-exist')).rejects.toThrow(NotFoundError);
});

test('an invalid payload fails Zod validation', async () => {
  const api = createCatalogueApi({
    latencyMs: 0,
    products: [{ id: 'bad', brand: 'X', name: 'Y', category: 'bags', priceMinor: -5 }],
  });
  await expect(api.getProducts()).rejects.toThrow();
});
