export type HttpMethod =
  | "GET"
  | "POST"
  | "PUT"
  | "PATCH"
  | "DELETE"
  | "OPTIONS";

export type MethodFilter = "ALL" | HttpMethod;
export type DetailTab = "headers" | "payload" | "response";
export type SnippetFormat = "fetch" | "axios" | "typescript";

export interface HeaderEntry {
  name: string;
  value: string;
}

export interface CapturedRequest {
  id: string;
  label: string;
  method: HttpMethod;
  url: string;
  status: number;
  durationMs: number;
  startedAt: string;
  requestHeaders: HeaderEntry[];
  responseHeaders: HeaderEntry[];
  requestBody?: string;
  responseBody?: string;
  responseMimeType: string;
  isApiCandidate?: boolean;
}

export interface FilterState {
  search: string;
  method: MethodFilter;
  apiOnly?: boolean;
}
