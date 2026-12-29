const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const root = path.join(__dirname, "..");
const read = file => fs.readFileSync(path.join(root, file), "utf8");
const {sections, items} = vm.runInNewContext(read("familia-4-data.js") + "\n({sections:SECTIONS, items:ITEMS})");

test("activity four has five parts with a growing amount of building and writing", () => {
  assert.equal(sections.length, 5);
  assert.equal(items.length, 50);
  const production = [0,1,2,3,4].map(part => items.slice(part * 10, part * 10 + 10)
    .filter(item => ["order","order_en","write","dictation"].includes(item.type)).length);
  assert.deepEqual(production, [4,5,6,7,8]);
  for (const item of items) {
    if (item.options) assert.ok(item.options.includes(item.answer), item.answer);
    if (item.type === "chat") assert.ok(["Diego","Pedro","Luis"].includes(item.who), item.who);
  }
});

test("the possessive and tener tables introduce their parts without vosotros", () => {
  const [, possessives, tener] = sections.map(section => section.intro?.html ?? "");
  for (const word of ["mis","tus","sus","nuestros"]) assert.ok(possessives.includes(`${word}`), word);
  for (const word of ["tengo","tienes","tiene","tenemos","tienen"]) assert.ok(tener.includes(`<td>${word}</td>`), word);
  assert.doesNotMatch(JSON.stringify(sections), /vosotr|vuestr|tenéis/i);
});

test("activity four requires activity three, keeps its own scores and is published", () => {
  const html = read("familia-4.html");
  assert.match(html, /isApproved\("familia-3"\)/);
  assert.match(html, /section\("familia-4"\)/);
  assert.doesNotMatch(html, /section\("familia-3"|familia-3-data/);
  assert.match(read("familia-3.html"), /href="familia-4\.html"/);
  assert.match(read(".github/workflows/pages.yml"), /familia-4\.html familia-4-data\.js/);
});
