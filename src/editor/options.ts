export interface EditorOptions {
  databaseUrl: string;
  origin: string;
  passwordHash: string;
  secret: string;
  blobToken: string;
}

export class EditorAccessError extends Error {
  constructor(readonly status: 401 | 403 | 405) {
    super("Editor request denied");
  }
}
