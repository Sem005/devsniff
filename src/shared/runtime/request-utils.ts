import * as runtime from "@/extension/shared/request-utils.mjs";
import type {
  CapturedRequest,
  DetailTab,
  FilterState,
  HeaderEntry,
  MethodFilter,
  SnippetFormat,
} from "@/src/shared/types/devsniff";

interface RequestUtilsRuntime {
  METHOD_OPTIONS: MethodFilter[];
  DETAIL_TABS: DetailTab[];
  SNIPPET_FORMATS: SnippetFormat[];
  cleanHeaders(headers: HeaderEntry[]): HeaderEntry[];
  filterRequests(
    requests: CapturedRequest[],
    filters: FilterState & { apiOnly?: boolean },
  ): CapturedRequest[];
  getMethodTone(method: CapturedRequest["method"]): string;
  getResponseKind(request: CapturedRequest): string;
  getStatusTone(status: number): string;
  isJsonMimeType(mimeType: string): boolean;
  prettifyContent(value?: string, emptyLabel?: string): string;
  renderHeadersView(
    request: CapturedRequest,
    labels?: {
      requestTitle?: string;
      responseTitle?: string;
      emptyRequest?: string;
      emptyResponse?: string;
    },
  ): string;
  truncateUrl(url: string, maxLength?: number): string;
  tryParseJson(value?: string): { ok: boolean; value: unknown };
}

const sharedRuntime = runtime as RequestUtilsRuntime;

export const METHOD_OPTIONS = sharedRuntime.METHOD_OPTIONS;
export const DETAIL_TABS = sharedRuntime.DETAIL_TABS;
export const SNIPPET_FORMATS = sharedRuntime.SNIPPET_FORMATS;

export function cleanHeaders(headers: HeaderEntry[]) {
  return sharedRuntime.cleanHeaders(headers);
}

export function filterRequests(
  requests: CapturedRequest[],
  filters: FilterState & { apiOnly?: boolean },
) {
  return sharedRuntime.filterRequests(requests, filters);
}

export function getMethodTone(method: CapturedRequest["method"]) {
  return sharedRuntime.getMethodTone(method);
}

export function getResponseKind(request: CapturedRequest) {
  return sharedRuntime.getResponseKind(request);
}

export function getStatusTone(status: number) {
  return sharedRuntime.getStatusTone(status);
}

export function isJsonMimeType(mimeType: string) {
  return sharedRuntime.isJsonMimeType(mimeType);
}

export function prettifyContent(value?: string, emptyLabel?: string) {
  return sharedRuntime.prettifyContent(value, emptyLabel);
}

export function renderHeadersView(
  request: CapturedRequest,
  labels?: {
    requestTitle?: string;
    responseTitle?: string;
    emptyRequest?: string;
    emptyResponse?: string;
  },
) {
  return sharedRuntime.renderHeadersView(request, labels);
}

export function truncateUrl(url: string, maxLength?: number) {
  return sharedRuntime.truncateUrl(url, maxLength);
}

export function tryParseJson(value?: string) {
  return sharedRuntime.tryParseJson(value);
}
