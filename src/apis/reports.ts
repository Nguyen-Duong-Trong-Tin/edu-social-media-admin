import type { IResponseSpecification } from "@/interfaces";
import type { IReportDetail, IReportHandle, IReportQueueItem, ReportTarget } from "@/interfaces/reports";

import { http } from ".";

export const findReportsApi = (params: object) =>
  http.get<IResponseSpecification<IReportQueueItem[]>>("v1/admin/reports", params);

export const countOpenReportsApi = () => http.get<{ count: number }>("v1/admin/reports/open-count");

export const findReportDetailApi = (type: ReportTarget, id: number) =>
  http.get<IReportDetail>(`v1/admin/reports/${type}/${id}`);

// Closes every open report about it
export const handleReportApi = (type: ReportTarget, id: number, payload: IReportHandle) =>
  http.post<null>(`v1/admin/reports/${type}/${id}/handle`, payload);
