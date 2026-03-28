export const METHOD_OPTIONS = ["ALL", "GET", "POST", "PUT", "PATCH", "DELETE"];
export const DETAIL_TABS = ["headers", "payload", "response"];
export const SNIPPET_FORMATS = ["fetch", "axios", "typescript"];

const STATIC_RESOURCE_HINTS = [
  ".css",
  ".js",
  ".mjs",
  ".svg",
  ".png",
  ".jpg",
  ".jpeg",
  ".gif",
  ".webp",
  ".ico",
  ".woff",
  ".woff2",
  ".ttf",
  ".map",
];

const NOISE_HEADERS = new Set([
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

function asArray(value) {
  return Array.isArray(value) ? value : [];
}

function getResponseContent(entry) {
  return new Promise((resolve) => {
    try {
      entry.getContent((content) => {
        resolve(content ?? "");
      });
    } catch {
      resolve("");
    }
  });
}

function getHeaderValue(headers, headerName) {
  const normalizedName = headerName.toLowerCase();

  return (
    headers.find((header) => header.name.toLowerCase() === normalizedName)?.value ?? ""
  );
}

export function normalizeHeaders(headers) {
  return asArray(headers)
    .map((header) => ({
      name: String(header?.name ?? "").trim(),
      value: String(header?.value ?? "").trim(),
    }))
    .filter((header) => header.name.length > 0);
}

export function cleanHeaders(headers) {
  return normalizeHeaders(headers).filter((header) => {
    return !NOISE_HEADERS.has(header.name.toLowerCase());
  });
}

export function isJsonMimeType(mimeType) {
  return String(mimeType ?? "").toLowerCase().includes("json");
}

export function tryParseJson(value) {
  if (!value || value.trim().length === 0) {
    return { ok: false, value: null };
  }

  try {
    return {
      ok: true,
      value: JSON.parse(value),
    };
  } catch {
    return {
      ok: false,
      value: null,
    };
  }
}

export function prettifyContent(value) {
  const parsed = tryParseJson(value);

  if (parsed.ok) {
    return JSON.stringify(parsed.value, null, 2);
  }

  return value && value.trim().length ? value : "No content captured.";
}

export function truncateUrl(url, maxLength = 72) {
  if (url.length <= maxLength) {
    return url;
  }

  return `${url.slice(0, maxLength - 3)}...`;
}

export function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function getStatusTone(status) {
  if (status >= 500) {
    return "status-error";
  }

  if (status >= 400) {
    return "status-warn";
  }

  if (status >= 300) {
    return "status-info";
  }

  return "status-good";
}

export function getMethodTone(method) {
  switch (method) {
    case "GET":
      return "method-get";
    case "POST":
      return "method-post";
    case "PUT":
    case "PATCH":
      return "method-put";
    case "DELETE":
      return "method-delete";
    default:
      return "";
  }
}

export function getResponseKind(request) {
  if (isJsonMimeType(request.responseMimeType)) {
    return "JSON";
  }

  if (!request.responseBody) {
    return "Empty";
  }

  return "Text";
}

export function renderHeadersView(request) {
  const requestHeaders = normalizeHeaders(request.requestHeaders)
    .map((header) => `${header.name}: ${header.value}`)
    .join("\n");
  const responseHeaders = normalizeHeaders(request.responseHeaders)
    .map((header) => `${header.name}: ${header.value}`)
    .join("\n");

  return [
    "# Request headers",
    requestHeaders || "No request headers captured.",
    "",
    "# Response headers",
    responseHeaders || "No response headers captured.",
  ].join("\n");
}

export function isLikelyApiRequest(request) {
  const url = String(request.url ?? "").toLowerCase();
  const mimeType = String(request.responseMimeType ?? "").toLowerCase();
  const method = String(request.method ?? "GET").toUpperCase();

  if (STATIC_RESOURCE_HINTS.some((extension) => url.includes(extension))) {
    return false;
  }

  if (mimeType.includes("json") || mimeType.includes("graphql")) {
    return true;
  }

  if (url.includes("/api/") || url.includes("/graphql")) {
    return true;
  }

  return ["POST", "PUT", "PATCH", "DELETE"].includes(method);
}

export function filterRequests(requests, filters) {
  const search = filters.search.trim().toLowerCase();

  return requests.filter((request) => {
    if (filters.apiOnly && !request.isApiCandidate) {
      return false;
    }

    if (filters.method !== "ALL" && request.method !== filters.method) {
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

export function createLabelFromUrl(url) {
  try {
    const parsedUrl = new URL(url);
    const segments = parsedUrl.pathname.split("/").filter(Boolean);
    const interestingSegments = segments.slice(-2).map((segment) => {
      if (/^\d+$/.test(segment)) {
        return `#${segment}`;
      }

      return segment.replace(/[-_]/g, " ");
    });

    if (interestingSegments.length === 0) {
      return parsedUrl.hostname;
    }

    return interestingSegments
      .map((segment) => segment.charAt(0).toUpperCase() + segment.slice(1))
      .join(" / ");
  } catch {
    return "Captured request";
  }
}

export async function createCapturedRequest(entry, id) {
  const requestHeaders = normalizeHeaders(entry?.request?.headers);
  const responseHeaders = normalizeHeaders(entry?.response?.headers);
  const responseMimeType =
    entry?.response?.content?.mimeType ||
    getHeaderValue(responseHeaders, "content-type") ||
    "text/plain";
  const responseBody = await getResponseContent(entry);

  const capturedRequest = {
    id,
    label: createLabelFromUrl(entry?.request?.url ?? ""),
    method: String(entry?.request?.method ?? "GET").toUpperCase(),
    url: String(entry?.request?.url ?? ""),
    status: Number(entry?.response?.status ?? 0),
    durationMs: Math.round(Number(entry?.time ?? 0)),
    startedAt: entry?.startedDateTime ?? new Date().toISOString(),
    requestHeaders,
    responseHeaders,
    requestBody: entry?.request?.postData?.text ?? "",
    responseBody,
    responseMimeType,
    isApiCandidate: false,
  };

  capturedRequest.isApiCandidate = isLikelyApiRequest(capturedRequest);

  return capturedRequest;
}
