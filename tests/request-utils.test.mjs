import assert from "node:assert/strict";
import {
  cleanHeaders,
  createCapturedRequest,
  filterRequests,
  isLikelyApiRequest,
  maskSensitiveHeaderValue,
  prettifyContent,
  renderHeadersView,
  tryParseJson,
} from "../extension/shared/request-utils.mjs";
import {
  assetRequest,
  formSubmitRequest,
  loginRequest,
  projectsListRequest,
} from "./fixtures/captured-requests.mjs";
import { runSuite } from "./helpers/test-harness.mjs";

export async function runRequestUtilsSuite() {
  return runSuite("request-utils", [
    [
      "cleanHeaders removes noisy browser headers and keeps useful ones",
      () => {
        const cleaned = cleanHeaders(loginRequest.requestHeaders);

        assert.deepEqual(cleaned, [
          { name: "Accept", value: "application/json" },
          { name: "Authorization", value: "Bearer preview-token" },
          { name: "Content-Type", value: "application/json" },
        ]);
      },
    ],
    [
      "maskSensitiveHeaderValue hides secrets while keeping the auth scheme readable",
      () => {
        assert.equal(
          maskSensitiveHeaderValue("Authorization", "Bearer preview-token"),
          "Bearer ••••",
        );
        assert.equal(maskSensitiveHeaderValue("Cookie", "session=abc123"), "••••");
        assert.equal(maskSensitiveHeaderValue("X-Trace-Id", "req_123"), "req_123");
      },
    ],
    [
      "tryParseJson parses valid JSON and rejects invalid input",
      () => {
        assert.equal(tryParseJson('{"ok":true}').ok, true);
        assert.deepEqual(tryParseJson('{"ok":true}').value, { ok: true });
        assert.equal(tryParseJson("not-json").ok, false);
        assert.equal(tryParseJson("").ok, false);
      },
    ],
    [
      "prettifyContent formats JSON and falls back to the provided empty label",
      () => {
        assert.equal(
          prettifyContent('{"project":"DevSniff"}', "Nothing here"),
          '{\n  "project": "DevSniff"\n}',
        );
        assert.equal(prettifyContent("", "Nothing here"), "Nothing here");
        assert.equal(prettifyContent("plain text", "Nothing here"), "plain text");
      },
    ],
    [
      "renderHeadersView uses provided labels and empty fallbacks",
      () => {
        const view = renderHeadersView(
          {
            requestHeaders: [
              { name: "Authorization", value: "Bearer token" },
              { name: "Cookie", value: "session=123" },
            ],
            responseHeaders: [{ name: "Set-Cookie", value: "secret=value" }],
          },
          {
            requestTitle: "# Req",
            responseTitle: "# Res",
            emptyRequest: "No req",
            emptyResponse: "No res",
          },
        );

        assert.equal(
          view,
          "# Req\nAuthorization: Bearer ••••\nCookie: ••••\n\n# Res\nSet-Cookie: ••••",
        );
      },
    ],
    [
      "isLikelyApiRequest keeps API calls and ignores static assets",
      () => {
        assert.equal(isLikelyApiRequest(loginRequest), true);
        assert.equal(isLikelyApiRequest(projectsListRequest), true);
        assert.equal(isLikelyApiRequest(formSubmitRequest), true);
        assert.equal(isLikelyApiRequest(assetRequest), false);
        assert.equal(
          isLikelyApiRequest({
            ...assetRequest,
            url: "https://studio.devsniff.local/graphql",
            responseMimeType: "application/json",
          }),
          true,
        );
      },
    ],
    [
      "filterRequests applies method, search and apiOnly filters together",
      () => {
        const requests = [projectsListRequest, loginRequest, assetRequest];

        assert.deepEqual(
          filterRequests(requests, {
            search: "auth",
            method: "POST",
            apiOnly: true,
          }).map((request) => request.id),
          ["login-post"],
        );

        assert.deepEqual(
          filterRequests(requests, {
            search: "",
            method: "ALL",
            apiOnly: false,
          }).map((request) => request.id),
          ["projects-list", "login-post", "asset-script"],
        );
      },
    ],
    [
      "createCapturedRequest normalizes a HAR-like entry and resolves response content",
      async () => {
        const harEntry = {
          startedDateTime: "2026-04-09T10:00:00.000Z",
          time: 87.6,
          request: {
            method: "post",
            url: "https://api.devsniff.local/v1/mockups",
            headers: [
              { name: "Content-Type", value: "application/json" },
              { name: "Referer", value: "https://studio.devsniff.local" },
            ],
            postData: {
              text: '{"name":"Landing page"}',
            },
          },
          response: {
            status: 201,
            headers: [{ name: "Content-Type", value: "application/json" }],
            content: {
              mimeType: "",
            },
          },
          getContent(callback) {
            callback('{"id":12,"status":"draft"}');
          },
        };

        const request = await createCapturedRequest(harEntry, "mockup-create");

        assert.equal(request.id, "mockup-create");
        assert.equal(request.label, "V1 / Mockups");
        assert.equal(request.method, "POST");
        assert.equal(request.status, 201);
        assert.equal(request.durationMs, 88);
        assert.equal(request.responseMimeType, "application/json");
        assert.equal(request.responseBody, '{"id":12,"status":"draft"}');
        assert.equal(request.isApiCandidate, true);
        assert.deepEqual(request.requestHeaders, [
          { name: "Content-Type", value: "application/json" },
          { name: "Referer", value: "https://studio.devsniff.local" },
        ]);
      },
    ],
    [
      "createCapturedRequest falls back to postData params for form submissions",
      async () => {
        const harEntry = {
          startedDateTime: "2026-04-09T10:03:00.000Z",
          time: 41.2,
          request: {
            method: "post",
            url: "https://api.devsniff.local/v1/search",
            headers: [
              {
                name: "Content-Type",
                value: "application/x-www-form-urlencoded; charset=UTF-8",
              },
            ],
            postData: {
              params: [
                { name: "query", value: "landing page" },
                { name: "status", value: "draft" },
              ],
            },
          },
          response: {
            status: 200,
            headers: [{ name: "Content-Type", value: "application/json" }],
            content: {
              mimeType: "application/json",
            },
          },
          getContent(callback) {
            callback('{"ok":true}');
          },
        };

        const request = await createCapturedRequest(harEntry, "search-submit");

        assert.equal(request.requestBody, "query=landing+page&status=draft");
        assert.equal(request.isApiCandidate, true);
      },
    ],
  ]);
}
