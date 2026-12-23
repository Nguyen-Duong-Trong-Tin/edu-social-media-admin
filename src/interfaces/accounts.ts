export interface IAccount {
  id: number;
  fullName: string;
  userName: string;
  avatar: string | null;
  isActive: boolean;
  roleId: number;
  roleName: string;
  createdAt: string;
  updatedAt: string;
}

// Logged-in account from /v1/admin/auth/me
export interface IAccountMe extends IAccount {
  permissions: string[];
}

export interface IAccountCreate {
  fullName: string;
  userName: string;
  password: string;
  roleId: number;
}

export interface IAccountUpdate {
  fullName?: string;
  roleId?: number;
}

export interface IAccountsState {
  loggedInAccount: IAccountMe | null;
}
