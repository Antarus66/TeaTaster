export type Kind = { id: number; name: string };

export type Details = {
  name: string;
  type: number | string;
  producer: string;
  year: number | string | null;
};

export type Tea = Details & { id: number; type_name: string; archived_at: string | null };
