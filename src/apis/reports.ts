import type { IResponseSpecification } from "@/interfaces";
import type { IReportQueueItem } from "@/interfaces/reports";

import { http } from ".";

export const findReportsApi = (params: object) =>
  http.get<IResponseSpecification<IReportQueueItem[]>>("v1/admin/reports", params);

export const countOpenReportsApi = () => http.get<{ count: number }>("v1/admin/reports/open-count");
