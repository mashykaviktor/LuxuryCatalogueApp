import { z } from 'zod';

export const CATEGORIES = ['bags', 'shoes', 'watches'] as const;

export const ProductSchema = z.object({
  id: z.string(),
  brand: z.string(),
  name: z.string(),
  category: z.enum(CATEGORIES),
  /** Integer pence. Never a float — format for display with `formatPrice`. */
  priceMinor: z.int().nonnegative(),
  images: z.array(z.url()).min(1),
  /** 0 means sold out. */
  stock: z.int().nonnegative(),
  membersOnly: z.boolean(),
  description: z.string(),
});

export const ProductsSchema = z.array(ProductSchema);

export type Product = z.infer<typeof ProductSchema>;
export type Category = Product['category'];
