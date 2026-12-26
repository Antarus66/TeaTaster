export type Kind = { id: number; name: string };

export type Details = {
  name: string;
  type: number | string;
  producer: string;
  year: number | string | null;
};

export type Tea = Details & { id: number; type_name: string; archived_at: string | null };
export const empty: Details = { name: '', type: '', producer: '', year: '' };

export function fields({ name, type, producer, year }: Details) {
  return { name: name.trim(), type: Number(type), producer, year: year ? Number(year) : null };
}
