import type { IResponseSpecification } from "@/interfaces";
import type { IAuditLog } from "@/interfaces/auditLogs";

import { http } from ".";

export const findAuditLogsApi = (params: object) =>
  http.get<IResponseSpecification<IAuditLog[]>>("v1/admin/audit-logs", params);
