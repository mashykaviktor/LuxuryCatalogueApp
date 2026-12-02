import { useQuery, useQueryClient } from '@tanstack/react-query';
import { createContext, useContext, type ReactNode } from 'react';

import { createCatalogueApi, NotFoundError, type CatalogueApi } from './client';
import type { Category, Product } from './schema';

const defaultApi = createCatalogueApi({ latencyMs: 300 });

const ApiContext = createContext<CatalogueApi>(defaultApi);

export function ApiProvider({
  api = defaultApi,
  children,
}: {
  api?: CatalogueApi;
  children: ReactNode;
}) {
  return <ApiContext.Provider value={api}>{children}</ApiContext.Provider>;
}

export function useApi(): CatalogueApi {
  return useContext(ApiContext);
}

export const productKeys = {
  all: ['products'] as const,
  list: (category?: Category) => [...productKeys.all, 'list', category ?? 'all'] as const,
  detail: (id: string) => [...productKeys.all, 'detail', id] as const,
};

export function useProducts(category?: Category) {
  const api = useApi();
  return useQuery({
    queryKey: productKeys.list(category),
    queryFn: () => api.getProducts(category),
  });
}

export function useProduct(id: string) {
  const api = useApi();
  const queryClient = useQueryClient();

  return useQuery({
    queryKey: productKeys.detail(id),
    queryFn: () => api.getProduct(id),
    // Seeds the detail screen from whatever product-list query is already
    // cached, so opening a product never shows a spinner for data we've
    // already fetched. Checks every cached list (not just the unfiltered
    // one), since the user may have arrived via a category filter.
    placeholderData: () => {
      const lists = queryClient.getQueriesData<Product[]>({ queryKey: productKeys.all });
      for (const [, products] of lists) {
        const match = products?.find((product) => product.id === id);
        if (match) return match;
      }
      return undefined;
    },
    // Per the brief: a 404 is a fact about the product, not a transient
    // failure — retrying it would just repeat the same NotFoundError.
    retry: (_failureCount, error) => !(error instanceof NotFoundError),
  });
}
