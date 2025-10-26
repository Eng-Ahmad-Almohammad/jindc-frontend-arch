#!/usr/bin/env node

/**
 * Coverage checker script for CI/CD
 * Reads Jest coverage reports and validates against thresholds
 */

const fs = require('fs');
const path = require('path');

function checkCoverageFile(filePath, projectName, thresholds) {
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
      { name: 'Lines', value: total.lines.pct, threshold: thresholds.lines },
      {
        name: 'Functions',
        value: total.functions.pct,
        threshold: thresholds.functions,
      },
      {
        name: 'Branches',
        value: total.branches.pct,
        threshold: thresholds.branches,
      },
      {
        name: 'Statements',
        value: total.statements.pct,
        threshold: thresholds.statements,
      },
    ];

    const failed = metrics.filter((metric) => metric.value < metric.threshold);

    if (failed.length > 0) {
      console.log(`❌ ${projectName} failed coverage threshold:`);
      failed.forEach((metric) => {
        console.log(
          `  ${metric.name}: ${metric.value}% (needs ${metric.threshold}%)`
        );
      });
      return false;
    } else {
      console.log(`✅ ${projectName} meets coverage thresholds`);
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
    {
      name: 'UI Package',
      path: 'packages/ui/coverage/coverage-summary.json',
      thresholds: { lines: 90, functions: 90, branches: 90, statements: 90 },
    },
    {
      name: 'Admins App',
      path: 'apps/admins/coverage/coverage-summary.json',
      thresholds: { lines: 80, functions: 55, branches: 60, statements: 80 },
    },
    {
      name: 'Public App',
      path: 'apps/public/coverage/coverage-summary.json',
      thresholds: { lines: 55, functions: 35, branches: 15, statements: 55 },
    },
  ];

  let allPassed = true;

  for (const project of projects) {
    const passed = checkCoverageFile(
      project.path,
      project.name,
      project.thresholds
    );
    allPassed = allPassed && passed;
  }

  console.log('\n' + '='.repeat(50));
  if (allPassed) {
    console.log('🎉 All projects meet their coverage thresholds!');
    process.exit(0);
  } else {
    console.log('💥 Some projects failed their coverage thresholds!');
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}

module.exports = { checkCoverageFile };
