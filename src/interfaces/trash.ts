export type TrashType = 'USER' | 'GROUP' | 'USER_ARTICLE' | 'GROUP_ARTICLE' | 'GROUP_TASK';

export interface ITrashItem {
  type: TrashType;
  id: number;
  label: string | null;
  deletedAt: string;
  deletedByName: string | null;
}
