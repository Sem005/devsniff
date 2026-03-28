import type {
  CapturedRequest,
  FilterState,
  HeaderEntry,
} from "@/src/shared/types/devsniff";

const browserNoiseHeaders = new Set([
  "accept-encoding",
  "connection",
  "content-length",
  "host",
  "origin",
  "priority",
  "referer",
  "sec-ch-ua",
  "sec-ch-ua-mobile",
  "sec-ch-ua-platform",
  "sec-fetch-dest",
  "sec-fetch-mode",
  "sec-fetch-site",
  "user-agent",
]);

export function truncateUrl(url: string, maxLength = 54) {
  if (url.length <= maxLength) {
    return url;
  }

  return `${url.slice(0, maxLength - 1)}…`;
}

export function isJsonMimeType(mimeType: string) {
  return mimeType.toLowerCase().includes("json");
}

export function tryParseJson(value?: string) {
  if (!value || value.trim().length === 0) {
    return { ok: false as const, value: null };
  }

  try {
    return {
      ok: true as const,
      value: JSON.parse(value) as unknown,
    };
  } catch {
    return { ok: false as const, value: null };
  }
}

export function prettifyContent(value?: string) {
  const parsed = tryParseJson(value);

  if (parsed.ok) {
    return JSON.stringify(parsed.value, null, 2);
  }

  return value?.trim().length ? value : "No content captured.";
}

export function cleanHeaders(headers: HeaderEntry[]) {
  return headers.filter((header) => {
    const lowerName = header.name.toLowerCase();

    if (browserNoiseHeaders.has(lowerName)) {
      return false;
    }

    return true;
  });
}

export function filterCapturedRequests(
  requests: CapturedRequest[],
  filterState: FilterState,
) {
  const search = filterState.search.trim().toLowerCase();

  return requests.filter((request) => {
    if (filterState.method !== "ALL" && request.method !== filterState.method) {
      return false;
    }

    if (!search) {
      return true;
    }

    return (
      request.url.toLowerCase().includes(search) ||
      request.label.toLowerCase().includes(search)
    );
  });
}

export function getStatusTone(status: number) {
  if (status >= 500) {
    return "bg-red-500/15 text-red-200 ring-red-500/40";
  }

  if (status >= 400) {
    return "bg-amber-500/15 text-amber-200 ring-amber-500/40";
  }

  if (status >= 300) {
    return "bg-sky-500/15 text-sky-200 ring-sky-500/40";
  }

  return "bg-emerald-500/15 text-emerald-200 ring-emerald-500/40";
}

export function getMethodTone(method: CapturedRequest["method"]) {
  switch (method) {
    case "GET":
      return "text-cyan-300";
    case "POST":
      return "text-emerald-300";
    case "PUT":
    case "PATCH":
      return "text-amber-300";
    case "DELETE":
      return "text-rose-300";
    default:
      return "text-slate-200";
  }
}

export function getResponseKind(request: CapturedRequest) {
  if (isJsonMimeType(request.responseMimeType)) {
    return "JSON";
  }

  if (!request.responseBody) {
    return "Empty";
  }

  return "Text";
}
