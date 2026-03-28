import type { CapturedRequest, FilterState } from "@/src/shared/types/devsniff";
import {
  cleanHeaders,
  DETAIL_TABS,
  getMethodTone,
  getResponseKind,
  getStatusTone,
  isJsonMimeType,
  METHOD_OPTIONS,
  prettifyContent,
  renderHeadersView,
  SNIPPET_FORMATS,
  truncateUrl,
  tryParseJson,
  filterRequests,
} from "@/src/shared/runtime/request-utils";

export {
  cleanHeaders,
  DETAIL_TABS,
  getMethodTone,
  getResponseKind,
  getStatusTone,
  isJsonMimeType,
  METHOD_OPTIONS,
  prettifyContent,
  renderHeadersView,
  SNIPPET_FORMATS,
  truncateUrl,
  tryParseJson,
};

export function filterCapturedRequests(
  requests: CapturedRequest[],
  filterState: FilterState,
) {
  return filterRequests(requests, {
    ...filterState,
    apiOnly: false,
  });
}
