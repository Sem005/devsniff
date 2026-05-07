import { runBackgroundBridgeSuite } from "./background-bridge.test.mjs";
import { runCodegenSuite } from "./codegen.test.mjs";
import { runRequestUtilsSuite } from "./request-utils.test.mjs";
import { runSessionControllerSuite } from "./session-controller.test.mjs";
import { printSummary } from "./helpers/test-harness.mjs";

const results = [];

results.push(await runRequestUtilsSuite());
results.push(await runCodegenSuite());
results.push(await runSessionControllerSuite());
results.push(await runBackgroundBridgeSuite());

printSummary(results);
