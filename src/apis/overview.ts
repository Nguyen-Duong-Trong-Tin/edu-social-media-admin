import type { IOverview } from "@/interfaces/overview";

import { http } from ".";

export const findOverviewApi = (days: number) => http.get<IOverview>("v1/admin/overview", { days });
