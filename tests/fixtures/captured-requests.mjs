export const projectsListRequest = {
  id: "projects-list",
  label: "Projects List",
  method: "GET",
  url: "https://api.devsniff.local/v1/projects?workspace=agency&include=owner",
  status: 200,
  durationMs: 186,
  startedAt: "2026-03-26T16:10:42.000Z",
  requestHeaders: [
    { name: "Accept", value: "application/json" },
    { name: "Authorization", value: "Bearer devsniff-demo-token" },
    { name: "Referer", value: "https://studio.devsniff.local/dashboard" },
    { name: "User-Agent", value: "Mozilla/5.0" },
  ],
  responseHeaders: [
    { name: "Content-Type", value: "application/json; charset=utf-8" },
    { name: "Cache-Control", value: "private, max-age=0" },
    { name: "X-Trace-Id", value: "req_8a91ce4" },
  ],
  responseMimeType: "application/json",
  responseBody: JSON.stringify(
    {
      projects: [
        {
          id: 84,
          name: "Pulse Commerce",
          owner: {
            id: "usr_203",
            name: "Ada Martin",
          },
          tags: ["b2b", "checkout", "live"],
        },
        {
          id: 85,
          name: "Atlas Analytics",
          owner: {
            id: "usr_104",
            name: "Nora Xu",
          },
          tags: ["dashboard", "internal"],
        },
      ],
      meta: {
        total: 2,
        page: 1,
        hasMore: false,
      },
    },
    null,
    2,
  ),
  isApiCandidate: true,
};

export const loginRequest = {
  id: "login-post",
  label: "Login",
  method: "POST",
  url: "https://api.devsniff.local/v1/auth/login",
  status: 200,
  durationMs: 243,
  startedAt: "2026-03-26T16:11:08.000Z",
  requestHeaders: [
    { name: "Accept", value: "application/json" },
    { name: "Authorization", value: "Bearer preview-token" },
    { name: "Content-Type", value: "application/json" },
    { name: "Origin", value: "https://studio.devsniff.local" },
    { name: "Sec-Fetch-Mode", value: "cors" },
  ],
  responseHeaders: [
    { name: "Content-Type", value: "application/json; charset=utf-8" },
    { name: "Set-Cookie", value: "session=abc123; HttpOnly; Secure" },
    { name: "X-Request-Id", value: "auth_1139" },
  ],
  requestBody: JSON.stringify(
    {
      email: "ada@devsniff.local",
      password: "secret-pass",
    },
    null,
    2,
  ),
  responseMimeType: "application/json",
  responseBody: JSON.stringify(
    {
      token: "jwt-devsniff-demo-token",
      expiresIn: 3600,
      user: {
        id: "usr_203",
        email: "ada@devsniff.local",
        role: "admin",
      },
    },
    null,
    2,
  ),
  isApiCandidate: true,
};

export const deleteProjectRequest = {
  id: "delete-project",
  label: "Delete Project",
  method: "DELETE",
  url: "https://api.devsniff.local/v1/projects/85",
  status: 204,
  durationMs: 148,
  startedAt: "2026-03-26T16:13:51.000Z",
  requestHeaders: [
    { name: "Accept", value: "*/*" },
    { name: "Authorization", value: "Bearer devsniff-demo-token" },
    { name: "X-Workspace", value: "agency" },
    { name: "Referer", value: "https://studio.devsniff.local/projects" },
  ],
  responseHeaders: [{ name: "X-Request-Id", value: "proj_2040" }],
  responseMimeType: "text/plain",
  responseBody: "",
  isApiCandidate: true,
};

export const assetRequest = {
  id: "asset-script",
  label: "Bundle Script",
  method: "GET",
  url: "https://studio.devsniff.local/_next/static/chunks/app.js",
  status: 200,
  durationMs: 23,
  startedAt: "2026-03-26T16:13:51.000Z",
  requestHeaders: [],
  responseHeaders: [{ name: "Content-Type", value: "application/javascript" }],
  responseMimeType: "application/javascript",
  responseBody: "console.log('asset');",
  isApiCandidate: false,
};

export const formSubmitRequest = {
  id: "filters-submit",
  label: "Filters Submit",
  method: "POST",
  url: "https://api.devsniff.local/v1/search",
  status: 200,
  durationMs: 94,
  startedAt: "2026-04-09T10:10:00.000Z",
  requestHeaders: [
    { name: "Content-Type", value: "application/x-www-form-urlencoded; charset=UTF-8" },
    { name: "Authorization", value: "Bearer filters-token" },
    { name: "Cookie", value: "session=abc123" },
  ],
  responseHeaders: [{ name: "Content-Type", value: "application/json" }],
  requestBody: "query=landing+page&status=draft&tag=ui&tag=api",
  responseMimeType: "application/json",
  responseBody: JSON.stringify(
    {
      results: [
        { id: 12, name: "Landing page" },
        { id: 18, name: "Pricing page" },
      ],
    },
    null,
    2,
  ),
  isApiCandidate: true,
};
