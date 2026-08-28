// Smoke tests for the JavaScript dependencies (hot-formula-parser, lodash).
// Exercises the formula parser and core lodash helpers with sample inputs,
// asserting the results so regressions fail the script with a non-zero exit.
const assert = require('assert');
const { Parser } = require('hot-formula-parser');
const _ = require('lodash');

const parser = new Parser();

// Helper: evaluate a formula and assert the expected result.
function checkFormula(formula, expected) {
  const { error, result } = parser.parse(formula);
  assert.strictEqual(error, null, `Formula "${formula}" returned error: ${error}`);
  assert.deepStrictEqual(result, expected, `Formula "${formula}" => ${result}, expected ${expected}`);
  console.log(`PASS  ${formula} => ${JSON.stringify(result)}`);
}

// Basic arithmetic and spreadsheet-style functions.
checkFormula('SUM(1, 2, 3)', 6);
checkFormula('AVERAGE(2, 4, 6)', 4);
checkFormula('IF(1 > 0, "yes", "no")', 'yes');
checkFormula('CONCATENATE("dep", "endabot")', 'dependabot');
checkFormula('MAX(3, 9, 5) * 2', 18);
checkFormula('ROUND(3.14159, 2)', 3.14);

// Cell/range resolution via parser callbacks (typical spreadsheet usage).
parser.on('callCellValue', (cell, done) => done(cell.label === 'A1' ? 10 : 0));
checkFormula('A1 + 5', 15);

// lodash helpers commonly used alongside the parser.
assert.deepStrictEqual(_.chunk([1, 2, 3, 4], 2), [[1, 2], [3, 4]]);
assert.strictEqual(_.get({ a: { b: 42 } }, 'a.b'), 42);
assert.strictEqual(_.template('Hello <%= name %>')({ name: 'world' }), 'Hello world');
console.log('PASS  lodash chunk/get/template helpers');

console.log('All JavaScript smoke tests passed.');
