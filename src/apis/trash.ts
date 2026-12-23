import type { IResponseSpecification } from "@/interfaces";
import type { ITrashItem, TrashType } from "@/interfaces/trash";

import { http } from ".";

export const findTrashApi = (params: object) =>
  http.get<IResponseSpecification<ITrashItem[]>>("v1/admin/trash", params);

export const restoreTrashItemApi = (type: TrashType, id: number) =>
  http.post<null>(`v1/admin/trash/${type}/${id}/restore`);
