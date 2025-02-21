export interface ApiAction {
  type: string;
  meta?: {
    api?: {
      url: string;
      method: string;
      data?: unknown;
      onSuccess?: (data: unknown) => unknown;
      onError?: (error: unknown) => unknown;
    };
  };
  payload?: unknown; // Optional payload if needed
}
