import assert from "node:assert/strict";
import {
  generateAxiosSnippet,
  generateFetchSnippet,
  generateSnippet,
  generateTypeScriptSnippet,
} from "../extension/shared/codegen.mjs";
import {
  deleteProjectRequest,
  formSubmitRequest,
  loginRequest,
  projectsListRequest,
} from "./fixtures/captured-requests.mjs";
import { runSuite } from "./helpers/test-harness.mjs";

export async function runCodegenSuite() {
  return runSuite("codegen", [
    [
      "generateFetchSnippet keeps useful headers, serializes JSON body and reads JSON responses",
      () => {
        const snippet = generateFetchSnippet(loginRequest);

        assert.match(snippet, /export async function loginRequest\(\)/);
        assert.match(snippet, /Authorization/);
        assert.match(snippet, /Content-Type/);
        assert.doesNotMatch(snippet, /Origin/);
        assert.doesNotMatch(snippet, /Sec-Fetch-Mode/);
        assert.match(snippet, /body: JSON\.stringify\(/);
        assert.match(snippet, /await response\.json\(\)/);
      },
    ],
    [
      "generateAxiosSnippet produces a clean config and omits body when none exists",
      () => {
        const snippet = generateAxiosSnippet(deleteProjectRequest);

        assert.match(snippet, /import axios from "axios";/);
        assert.match(snippet, /method: "delete"/);
        assert.match(
          snippet,
          /url: "https:\/\/api\.devsniff\.local\/v1\/projects\/85"/,
        );
        assert.match(snippet, /X-Workspace/);
        assert.doesNotMatch(snippet, /Referer/);
        assert.doesNotMatch(snippet, /\bdata:/);
      },
    ],
    [
      "generateFetchSnippet handles form-urlencoded bodies and strips cookie headers",
      () => {
        const snippet = generateFetchSnippet(formSubmitRequest);

        assert.match(snippet, /new URLSearchParams\(\[/);
        assert.match(snippet, /\["query", "landing page"\]/);
        assert.match(snippet, /\["tag", "ui"\]/);
        assert.match(snippet, /\["tag", "api"\]/);
        assert.doesNotMatch(snippet, /Cookie/);
        assert.match(snippet, /Authorization/);
      },
    ],
    [
      "generateTypeScriptSnippet creates a typed response shape for JSON payloads",
      () => {
        const snippet = generateTypeScriptSnippet(projectsListRequest);

        assert.match(snippet, /export interface ProjectsList/);
        assert.match(snippet, /projects:/);
        assert.match(snippet, /meta: ProjectsListMeta;/);
        assert.match(snippet, /hasMore: boolean;/);
        assert.match(snippet, /export type ProjectsListResponse = ProjectsList;/);
      },
    ],
    [
      "generateTypeScriptSnippet falls back cleanly for non JSON responses",
      () => {
        const snippet = generateTypeScriptSnippet(deleteProjectRequest);

        assert.equal(snippet, "// Type generation is available only for JSON responses.");
      },
    ],
    [
      "generateSnippet routes formats to the expected generator",
      () => {
        assert.equal(generateSnippet(loginRequest, "fetch"), generateFetchSnippet(loginRequest));
        assert.equal(generateSnippet(loginRequest, "axios"), generateAxiosSnippet(loginRequest));
        assert.equal(
          generateSnippet(projectsListRequest, "typescript"),
          generateTypeScriptSnippet(projectsListRequest),
        );
      },
    ],
  ]);
}
