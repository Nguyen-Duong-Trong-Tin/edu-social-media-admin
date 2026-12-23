export interface IChatRoom {
  id: number;
  name: string;
  avatar: string | null;
  isActive: boolean;
  groupId: number | null;
  createdAt: string;
}

export interface IChatMessage {
  id: number;
  content: string | null;
  images: string | null;
  videos: string | null;
  userId: number;
  userFullName: string | null;
  createdAt: string;
}
