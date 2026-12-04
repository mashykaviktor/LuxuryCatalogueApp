import { fixtures } from '@/api/fixtures';
import { ImageAngleSchema } from '@/api/schema';

import { resolveProductImage, resolveProductImages } from './productImages';

test('every fixture product has a resolvable bundled image for each of its declared angles', () => {
  // require()'d assets are a number in a real Metro bundle, or jest-expo's
  // own asset-mock object under test — either way, resolving must succeed
  // and never produce a remote `uri`-bearing source. This is a Jest-level
  // wiring check, not proof an image actually decodes on a device.
  for (const product of fixtures) {
    for (const angle of product.images) {
      const source = resolveProductImage(product.id, angle);
      expect(source).toBeTruthy();
      expect(source).not.toEqual(expect.objectContaining({ uri: expect.any(String) }));
    }
  }
});

test('resolveProductImages preserves the fixture\'s own image ordering', () => {
  for (const product of fixtures) {
    const resolved = resolveProductImages(product);
    expect(resolved).toEqual(product.images.map((angle) => resolveProductImage(product.id, angle)));
  }
});

test('all 21 product-angle combinations from the photography manifest are represented', () => {
  const total = fixtures.reduce((sum, product) => sum + product.images.length, 0);
  expect(total).toBe(21);
  expect(fixtures).toHaveLength(9);
});

test('resolving an unknown product id fails explicitly, not silently', () => {
  expect(() => resolveProductImage('not-a-real-product', 'front')).toThrow(
    'No bundled image for not-a-real-product/front',
  );
});

test('resolving a declared-but-unmapped angle for a real product fails explicitly', () => {
  // vellum-co-mini-crossbody only has front/detail — 'side' is a valid
  // ImageAngle but not one this product has a bundled file for.
  const product = fixtures.find((p) => p.id === 'vellum-co-mini-crossbody')!;
  expect(product.images).not.toContain('side');
  expect(() => resolveProductImage(product.id, ImageAngleSchema.parse('side'))).toThrow(
    'No bundled image for vellum-co-mini-crossbody/side',
  );
});

test('no active fixture references a Picsum placeholder URL', () => {
  expect(JSON.stringify(fixtures)).not.toContain('picsum');
});
