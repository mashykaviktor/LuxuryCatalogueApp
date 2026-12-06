import { z } from 'zod';

export const CATEGORIES = ['bags', 'shoes', 'watches'] as const;

// Single source of truth for which angles a bundled product photo can be —
// reused by the asset registry (src/assets/productImages.ts) instead of a
// second, hand-duplicated literal union.
export const ImageAngleSchema = z.enum(['front', 'side', 'detail']);
export type ImageAngle = z.infer<typeof ImageAngleSchema>;

export const ProductSchema = z.object({
  id: z.string(),
  brand: z.string(),
  name: z.string(),
  category: z.enum(CATEGORIES),
  /** Integer pence. Never a float — format for display with `formatPrice`. */
  priceMinor: z.int().positive(),
  // Ordered angles this product has a bundled photo for, resolved to an
  // actual image source by src/assets/productImages.ts — kept separate from
  // the transport schema so Metro's require()-based bundling stays an
  // implementation detail, not something the API contract encodes.
  images: z.array(ImageAngleSchema).min(1),
  /** 0 means sold out. */
  stock: z.int().nonnegative(),
  membersOnly: z.boolean(),
  description: z.string(),
});

export const ProductsSchema = z.array(ProductSchema);

export type Product = z.infer<typeof ProductSchema>;
export type Category = Product['category'];
