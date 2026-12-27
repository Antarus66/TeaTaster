export type AccountDetails = {
  name: string | null;
  email: string | null;
  method: string | null;
  receipt: { version: string; date: string } | null;
};

export type AccountAccess = {
  details: AccountDetails;
  exportData?: () => Promise<Blob>;
  erase?: () => Promise<void>;
  verifyExport?: () => Promise<void>;
  verifyDelete?: () => Promise<void>;
  staff: boolean;
};
