import type { ISearchResult } from "@/interfaces/search";

import { http } from ".";

export const searchApi = (q: string) => http.get<ISearchResult[]>("v1/admin/search", { q });
