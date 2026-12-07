import { queryOptions } from "@tanstack/react-query";
import { getPublicCatalog } from "./catalog.functions";

export const publicCatalogQuery = queryOptions({ queryKey: ["public-catalog"], queryFn: () => getPublicCatalog(), staleTime: 30_000 });