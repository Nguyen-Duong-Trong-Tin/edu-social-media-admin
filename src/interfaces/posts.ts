export type PostKind = 'personal' | 'group';
export type PostVisibility = 'PUBLIC' | 'FRIENDS' | 'PRIVATE';

interface IArticle {
  id: number;
  images: string | null;
  videos: string | null;
  isActive: boolean;
  createdAt: string;
}

export interface IUserArticle extends IArticle {
  content: string;
  status: PostVisibility;
  userId: number;
  userFullName: string | null;
}

export interface IGroupArticle extends IArticle {
  name: string;
  description: string | null;
  groupId: number;
  groupName: string | null;
  // Null: written before authors were stored
  authorId: number | null;
  authorFullName: string | null;
}

// Either of them, for the same table
export interface IPost extends IArticle {
  // Only group posts have one
  title: string | null;
  text: string | null;
  authorId: number | null;
  authorName: string | null;
  // Only of personal posts
  visibility: PostVisibility | null;
  groupId: number | null;
  groupName: string | null;
}

export type PostBulkAction = 'HIDE' | 'SHOW' | 'DELETE';
