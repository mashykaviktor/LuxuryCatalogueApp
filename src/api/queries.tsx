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
  // A prefix matching every list query (any category) but no detail query —
  // used by useProduct's placeholderData below to search cached lists
  // without also matching ['products', 'detail', someOtherId], whose cached
  // data is a single Product, not an array.
  lists: ['products', 'list'] as const,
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
    // one), since the user may have arrived via a category filter. Must
    // filter to productKeys.lists specifically, not productKeys.all —
    // that broader prefix also matches ['products', 'detail', otherId]
    // queries, whose cached data is a single Product, not an array, which
    // would throw when .find() is called on it.
    placeholderData: () => {
      const lists = queryClient.getQueriesData<Product[]>({ queryKey: productKeys.lists });
      for (const [, products] of lists) {
        const match = products?.find((product) => product.id === id);
        if (match) return match;
      }
      return undefined;
    },
    // Per the brief: a 404 is a fact about the product, not a transient
    // failure — retrying it would just repeat the same NotFoundError. Other
    // errors get a small, bounded number of retries rather than retrying
    // forever — a persistent failure should reach isError (with a visible
    // retry button) instead of looping with exponential backoff indefinitely.
    retry: (failureCount, error) => !(error instanceof NotFoundError) && failureCount < 2,
  });
}
