import type { ImageRequireSource } from 'react-native';

import type { ImageAngle, Product } from '@/api/schema';

// Metro only resolves require() calls whose argument is a literal string, so
// this table can't be generated from the fixtures' product ids/angles — it
// has to spell out all 21 files by hand, kept in the same order as
// docs/PRODUCT_PHOTOGRAPHY.md's manifest.
const productImages: Record<string, Partial<Record<ImageAngle, ImageRequireSource>>> = {
  'maison-arlo-structured-shoulder-bag': {
    front: require('../../assets/products/maison-arlo-structured-shoulder-bag/front.webp'),
    side: require('../../assets/products/maison-arlo-structured-shoulder-bag/side.webp'),
    detail: require('../../assets/products/maison-arlo-structured-shoulder-bag/detail.webp'),
  },
  'vellum-co-mini-crossbody': {
    front: require('../../assets/products/vellum-co-mini-crossbody/front.webp'),
    detail: require('../../assets/products/vellum-co-mini-crossbody/detail.webp'),
  },
  'arnaud-house-soft-tote': {
    front: require('../../assets/products/arnaud-house-soft-tote/front.webp'),
    detail: require('../../assets/products/arnaud-house-soft-tote/detail.webp'),
  },
  'luca-ferrand-leather-loafer': {
    front: require('../../assets/products/luca-ferrand-leather-loafer/front.webp'),
    side: require('../../assets/products/luca-ferrand-leather-loafer/side.webp'),
    detail: require('../../assets/products/luca-ferrand-leather-loafer/detail.webp'),
  },
  'orsini-suede-ankle-boot': {
    front: require('../../assets/products/orsini-suede-ankle-boot/front.webp'),
    detail: require('../../assets/products/orsini-suede-ankle-boot/detail.webp'),
  },
  'belmore-classic-derby': {
    front: require('../../assets/products/belmore-classic-derby/front.webp'),
    detail: require('../../assets/products/belmore-classic-derby/detail.webp'),
  },
  'hartwell-automatic-field-watch-38mm': {
    front: require('../../assets/products/hartwell-automatic-field-watch-38mm/front.webp'),
    side: require('../../assets/products/hartwell-automatic-field-watch-38mm/side.webp'),
    detail: require('../../assets/products/hartwell-automatic-field-watch-38mm/detail.webp'),
  },
  'selkirk-vane-chronograph-steel': {
    front: require('../../assets/products/selkirk-vane-chronograph-steel/front.webp'),
    detail: require('../../assets/products/selkirk-vane-chronograph-steel/detail.webp'),
  },
  'the-orrery-co-moonphase-dress-watch': {
    front: require('../../assets/products/the-orrery-co-moonphase-dress-watch/front.webp'),
    detail: require('../../assets/products/the-orrery-co-moonphase-dress-watch/detail.webp'),
  },
};

// Thrown only on a drift between fixtures.ts and this table (both hand-
// authored, no real transport boundary between them) — not a case either
// file's own data can trigger on its own, but worth failing loudly rather
// than silently rendering a blank image if they ever disagree.
export function resolveProductImage(productId: string, angle: ImageAngle): ImageRequireSource {
  const source = productImages[productId]?.[angle];
  if (!source) {
    throw new Error(`No bundled image for ${productId}/${angle}`);
  }
  return source;
}

export function resolveProductImages(product: Pick<Product, 'id' | 'images'>): ImageRequireSource[] {
  return product.images.map((angle) => resolveProductImage(product.id, angle));
}
