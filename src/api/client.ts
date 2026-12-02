import { z } from 'zod';

import { fixtures } from './fixtures';
import { ProductSchema, type Category, type Product } from './schema';

export class NotFoundError extends Error {
  constructor(id: string) {
    super(`Product not found: ${id}`);
    this.name = 'NotFoundError';
  }
}

export interface CatalogueApi {
  getProducts(category?: Category): Promise<Product[]>;
  getProduct(id: string): Promise<Product>;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function createCatalogueApi({
  latencyMs = 0,
  products = fixtures,
}: {
  latencyMs?: number;
  /** Raw, unvalidated payload — override in tests to exercise Zod rejection. */
  products?: unknown;
} = {}): CatalogueApi {
  async function getAll(): Promise<Product[]> {
    await sleep(latencyMs);
    return z.array(ProductSchema).parse(products);
  }

  return {
    async getProducts(category) {
      const all = await getAll();
      return category ? all.filter((product) => product.category === category) : all;
    },
    async getProduct(id) {
      const all = await getAll();
      const found = all.find((product) => product.id === id);
      if (!found) throw new NotFoundError(id);
      return found;
    },
  };
}
