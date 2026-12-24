export type User = { id: string; name: string; image: string | null; role: 'admin' | 'member' };
export type Session = { user: User | null; csrf: string };
