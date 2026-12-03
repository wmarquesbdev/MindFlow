const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { restoreWindowState, DEFAULT_SIZE } = require('../window-state');

function model() {
  const context = vm.createContext({ structuredClone, URL, console, setInterval: () => 0,
    localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    document: { addEventListener() {}, querySelector: () => ({ hidden: false }) } });
  const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
  vm.runInContext(read('visuals.js') + '\n' + read('app.js').replace(/initializeSharedState\(\)\.catch\([\s\S]*?\n\}\);/, ''), context);
  return expression => vm.runInContext(expression, context);
}

const habitsState = `normalizeState({
  cycles: [{ id: 'c1', month: MONTH_KEY, name: 'Mês' }, { id: 'c2', month: '2020-01', name: 'Antigo' }],
  habitDefinitions: [
    { id: 'a', title: 'A', cycleId: 'c1' }, { id: 'old', title: 'Antigo', cycleId: 'c2' },
    { id: 'b', title: 'B', cycleId: 'c1' }, { id: 'c', title: 'C', cycleId: 'c1' }
  ],
  habits: { '2020-01-05': { old: true }, '2026-01-01': { b: false } }
})`;

test('app version matches package.json so release notes and updates agree', () => {
  const run = model();
  const pkg = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'package.json'), 'utf8'));
  assert.equal(run('APP_VERSION'), pkg.version);
  assert.ok(run('RELEASE_NOTES[APP_VERSION].items.length') >= 3);
});

test('moving a habit reorders the shared list used by the Today page', () => {
  const run = model();
  run(`state = ${habitsState}`);
  assert.equal(run("moveHabit('c', 'a', false)"), true);
  assert.deepEqual(Array.from(run('state.habitDefinitions.map(h => h.id)')), ['c', 'a', 'old', 'b']);
  assert.deepEqual(Array.from(run('habitsForDay(DATE_KEY).map(h => h.id)')), ['c', 'a', 'b']);
  assert.equal(run("moveHabit('c', 'b', true)"), true);
  assert.deepEqual(Array.from(run('habitsForDay(DATE_KEY).map(h => h.id)')), ['a', 'b', 'c']);
});

test('moving a habit ignores unknown ids and self drops without changing order', () => {
  const run = model();
  run(`state = ${habitsState}`);
  assert.equal(run("moveHabit('a', 'a', true)"), false);
  assert.equal(run("moveHabit('missing', 'a', true)"), false);
  assert.equal(run("moveHabit('a', 'missing', true)"), false);
  assert.deepEqual(Array.from(run('state.habitDefinitions.map(h => h.id)')), ['a', 'old', 'b', 'c']);
});

test('only habits that were never recorded can be deleted, and cycles forget them', () => {
  const run = model();
  run(`state = ${habitsState}`);
  assert.equal(run("habitHasRecords('old')"), true);
  assert.equal(run("habitHasRecords('b')"), true, 'an unchecked mark still counts as history');
  assert.equal(run("habitHasRecords('c')"), false);
  run("removeHabitDefinition('c')");
  assert.deepEqual(Array.from(run('state.habitDefinitions.map(h => h.id)')), ['a', 'old', 'b']);
  assert.equal(run("state.cycles.some(cycle => cycle.habitIds.includes('c'))"), false);
});

test('quick search finds records by accent-insensitive text and keeps pages without a query', () => {
  const run = model();
  const data = `({
    tasks: [{ id: 't1', title: 'Pagar condomínio', status: 'next', note: '', description: '', date: '' }, { id: 't2', title: 'Revisar contrato', status: 'done', note: 'condominio', description: '', date: '' }],
    notes: [{ id: 'n1', title: 'Ideias', body: 'Reunião do condomínio', category: 'Casa' }],
    learning: [{ id: 's1', title: 'Livro', author: '', category: 'Geral', type: 'reading', current: 1, total: 4 }],
    habitDefinitions: []
  })`;
  const pages = "[{ id: 'hoje', label: 'Hoje' }, { id: 'financas', label: 'Finanças' }]";
  const empty = run(`quickSearchResults('', ${data}, ${pages})`);
  assert.deepEqual(Array.from(empty.filter(item => item.type === 'page').map(item => item.id)), ['hoje', 'financas']);
  assert.equal(empty.some(item => ['task', 'note'].includes(item.type)), false);
  const found = run(`quickSearchResults('CONDOMINIO', ${data}, ${pages})`);
  assert.deepEqual(Array.from(found.filter(item => item.type === 'task').map(item => item.id)), ['t1', 't2'], 'open tasks come before done ones');
  assert.deepEqual(Array.from(found.filter(item => item.type === 'note').map(item => item.id)), ['n1']);
  const money = run(`quickSearchResults('financas', ${data}, ${pages})`);
  assert.ok(money.some(item => item.type === 'page' && item.id === 'financas'));
  assert.ok(money.some(item => item.type === 'action' && item.id === 'expense'));
});

test('release notes show once for existing people and never interrupt first-run setup', () => {
  const run = model();
  assert.equal(run("whatsNewDecision({}, { configured: true }, 'Ana')"), 'show');
  assert.equal(run("whatsNewDecision({ lastSeenVersion: APP_VERSION }, { configured: true }, 'Ana')"), 'none');
  assert.equal(run("whatsNewDecision({}, { configured: false }, '')"), 'mark');
  assert.equal(run("whatsNewDecision({ lastSeenVersion: '3.0.1' }, { configured: true }, 'Ana', '9.9.9')"), 'mark');
});

test('window state restores size safely and drops positions on missing displays', () => {
  const displays = [{ workArea: { x: 0, y: 0, width: 1920, height: 1040 } }];
  assert.deepEqual(restoreWindowState({ x: 100, y: 50, width: 1400, height: 900, maximized: true }, displays), { x: 100, y: 50, width: 1400, height: 900, maximized: true });
  assert.deepEqual(restoreWindowState({ x: 4000, y: 50, width: 1400, height: 900 }, displays), { width: 1400, height: 900, maximized: false });
  assert.deepEqual(restoreWindowState({ width: 200, height: 100 }, displays), { width: 760, height: 600, maximized: false });
  assert.deepEqual(restoreWindowState('corrompido', displays), { ...DEFAULT_SIZE, maximized: false });
});
