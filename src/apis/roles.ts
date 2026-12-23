import type { IResponseSpecification } from "@/interfaces";
import type { IPermission, IRole, IRolePayload } from "@/interfaces/roles";

import { http } from ".";

// There are few of them: they are always read all at once
export const findRolesApi = () =>
  http.get<IResponseSpecification<IRole[]>>("v1/admin/roles", { size: 1000, sort: "name,asc" });

export const findPermissionsApi = () =>
  http.get<IResponseSpecification<IPermission[]>>("v1/admin/permissions", { size: 1000 });

export const createRoleApi = (payload: IRolePayload) => http.post<IRole>("v1/admin/roles", payload);

export const updateRoleApi = (id: number, payload: IRolePayload) =>
  http.patch<IRole>(`v1/admin/roles/${id}`, payload);

export const deleteRoleApi = (id: number) => http.delete<null>(`v1/admin/roles/${id}`);

export const replaceRolePermissionsApi = (id: number, permissionIds: number[]) =>
  http.patch<IRole>(`v1/admin/roles/${id}/permissions`, { permissionIds });
