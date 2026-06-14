const fs = require('node:fs');
const path = require('node:path');
const Mocha = require('mocha');

const {
  EVENT_RUN_BEGIN,
  EVENT_RUN_END,
  EVENT_TEST_FAIL,
  EVENT_TEST_PASS,
  EVENT_TEST_PENDING
} = Mocha.Runner.constants;

class CtrfReporter {
  constructor(runner) {
    const tests = [];
    let startedAt = Date.now();
    let passed = 0;
    let failed = 0;
    let skipped = 0;
    let pending = 0;

    runner.on(EVENT_RUN_BEGIN, () => {
      startedAt = Date.now();
    });

    runner.on(EVENT_TEST_PASS, (test) => {
      passed += 1;
      tests.push(buildTest(test, 'passed'));
    });

    runner.on(EVENT_TEST_FAIL, (test, error) => {
      failed += 1;
      tests.push(buildTest(test, 'failed', error));
    });

    runner.on(EVENT_TEST_PENDING, (test) => {
      pending += 1;
      skipped += 1;
      tests.push(buildTest(test, 'pending'));
    });

    runner.once(EVENT_RUN_END, () => {
      const stoppedAt = Date.now();
      const report = {
        reportFormat: 'CTRF',
        specVersion: '0.0.0',
        timestamp: new Date(stoppedAt).toISOString(),
        generatedBy: 'custom-mocha-ctrf-reporter',
        results: {
          tool: {
            name: 'mocha'
          },
          summary: {
            tests: tests.length,
            passed,
            failed,
            skipped,
            pending,
            other: 0,
            start: startedAt,
            stop: stoppedAt,
            duration: stoppedAt - startedAt
          },
          tests
        }
      };

      const outputDir = path.resolve(process.cwd(), 'ctrf');
      fs.mkdirSync(outputDir, { recursive: true });
      fs.writeFileSync(
        path.join(outputDir, 'ctrf-report.json'),
        JSON.stringify(report, null, 2)
      );
    });
  }
}

function buildTest(test, status, error) {
  const startedAt = Date.now() - (test.duration || 0);
  const result = {
    name: test.fullTitle(),
    status,
    duration: test.duration || 0,
    start: startedAt,
    stop: Date.now(),
    suite: getSuiteNames(test),
    filePath: test.file || ''
  };

  if (error) {
    result.message = error.message;
    result.trace = error.stack;
  }

  return result;
}

function getSuiteNames(test) {
  const names = [];
  let suite = test.parent;

  while (suite && suite.title) {
    names.unshift(suite.title);
    suite = suite.parent;
  }

  return names.length > 0 ? names : ['Mocha'];
}

module.exports = CtrfReporter;
