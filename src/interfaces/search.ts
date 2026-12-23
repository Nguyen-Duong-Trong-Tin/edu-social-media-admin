export interface ISearchResult {
  type: 'USER' | 'GROUP' | 'MEETING';
  id: number;
  title: string;
  subtitle: string | null;
  avatar: string | null;
}
