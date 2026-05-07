function formatError(error) {
  if (error instanceof Error) {
    return error.stack ?? error.message;
  }

  return String(error);
}

export async function runSuite(name, cases) {
  let failed = 0;

  console.log(`\n# ${name}`);

  for (const [testName, testFn] of cases) {
    try {
      await testFn();
      console.log(`ok - ${testName}`);
    } catch (error) {
      failed += 1;
      console.error(`not ok - ${testName}`);
      console.error(formatError(error));
    }
  }

  return {
    failed,
    passed: cases.length - failed,
    total: cases.length,
  };
}

export function printSummary(results) {
  const summary = results.reduce(
    (accumulator, result) => {
      return {
        failed: accumulator.failed + result.failed,
        passed: accumulator.passed + result.passed,
        total: accumulator.total + result.total,
      };
    },
    { failed: 0, passed: 0, total: 0 },
  );

  console.log(
    `\nSummary: ${summary.passed}/${summary.total} passed, ${summary.failed} failed`,
  );

  if (summary.failed > 0) {
    process.exitCode = 1;
  }
}
