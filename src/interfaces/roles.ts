export interface IPermission {
  id: number;
  name: string;
  code: string;
}

export interface IRole {
  id: number;
  name: string;
  description: string | null;
  permissions: IPermission[];
}

export interface IRolePayload {
  name: string;
  description: string;
}
