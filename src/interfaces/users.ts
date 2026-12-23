import type { IResponseSpecification, ISpecification } from ".";

export interface IUser {
  id: number;
  fullName: string;
  slug: string;
  email: string;
  avatar: string | null;
  coverPhoto: string | null;
  bio: string | null;
  isActive: boolean;
  friendCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface IUserBrief {
  id: number;
  fullName: string;
  slug: string;
  avatar: string | null;
}

export interface IUserFriend {
  user: IUserBrief;
  friendsSince: string;
}

export interface IUserBlock {
  user: IUserBrief;
  blockedAt: string;
}

export interface IUserRelationsFind extends ISpecification {
  userId: number;
}

export interface IUsersFind extends ISpecification {
  fullName?: string;
  email?: string;
  isActive?: boolean;
}

export interface IUserCreate {
  fullName: string;
  email: string;
  password?: string;
  bio?: string;
}

export interface IUserUpdate {
  fullName?: string;
  bio?: string;
}

export interface IUsersState {
  users: IUser[];
  totalPages: number;
  userDetail: IUser | null;
  // Null until loaded
  userFriends: IResponseSpecification<IUserFriend[]> | null;
  userBlocks: IResponseSpecification<IUserBlock[]> | null;
}
