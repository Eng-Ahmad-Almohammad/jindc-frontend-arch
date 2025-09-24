#!/usr/bin/env node

/**
 * Coverage checker script for CI/CD
 * Reads Jest coverage reports and validates against thresholds
 */

const fs = require('fs');
const path = require('path');

const COVERAGE_THRESHOLD = 90;

function checkCoverageFile(filePath, projectName) {
  if (!fs.existsSync(filePath)) {
    console.error(`❌ Coverage file not found for ${projectName}: ${filePath}`);
    return false;
  }

  try {
    const coverage = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    const { total } = coverage;

    console.log(`\n📊 Coverage Report for ${projectName}:`);
    console.log(`  Lines: ${total.lines.pct}%`);
    console.log(`  Functions: ${total.functions.pct}%`);
    console.log(`  Branches: ${total.branches.pct}%`);
    console.log(`  Statements: ${total.statements.pct}%`);

    const metrics = [
      { name: 'Lines', value: total.lines.pct },
      { name: 'Functions', value: total.functions.pct },
      { name: 'Branches', value: total.branches.pct },
      { name: 'Statements', value: total.statements.pct },
    ];

    const failed = metrics.filter(
      (metric) => metric.value < COVERAGE_THRESHOLD
    );

    if (failed.length > 0) {
      console.log(
        `❌ ${projectName} failed coverage threshold (${COVERAGE_THRESHOLD}%):`
      );
      failed.forEach((metric) => {
        console.log(
          `  ${metric.name}: ${metric.value}% (needs ${COVERAGE_THRESHOLD}%)`
        );
      });
      return false;
    } else {
      console.log(
        `✅ ${projectName} meets coverage threshold (${COVERAGE_THRESHOLD}%)`
      );
      return true;
    }
  } catch (error) {
    console.error(
      `❌ Error reading coverage for ${projectName}:`,
      error.message
    );
    return false;
  }
}

function main() {
  console.log('🔍 Checking test coverage across all workspaces...\n');

  const projects = [
    { name: 'UI Package', path: 'packages/ui/coverage/coverage-summary.json' },
    { name: 'Admins App', path: 'apps/admins/coverage/coverage-summary.json' },
    { name: 'Public App', path: 'apps/public/coverage/coverage-summary.json' },
  ];

  let allPassed = true;

  for (const project of projects) {
    const passed = checkCoverageFile(project.path, project.name);
    allPassed = allPassed && passed;
  }

  console.log('\n' + '='.repeat(50));
  if (allPassed) {
    console.log('🎉 All projects meet the coverage threshold!');
    process.exit(0);
  } else {
    console.log('💥 Some projects failed the coverage threshold!');
    console.log(
      `Required: ${COVERAGE_THRESHOLD}% for lines, functions, branches, and statements`
    );
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}

module.exports = { checkCoverageFile, COVERAGE_THRESHOLD };
