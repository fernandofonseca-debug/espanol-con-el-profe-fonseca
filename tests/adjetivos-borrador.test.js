const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const activities = require("../adjetivos-borrador.js");

test("los borradores tienen cinco actividades de cinco partes de diez ejercicios", () => {
  assert.equal(activities.length, 5);
  for (const activity of activities) {
    assert.equal(activity.parts.length, 5);
    activity.parts.forEach((part, index) => {
      assert.equal(part.sentences.length, 5);
      assert.equal(part.items.length, 10);
      assert.equal(part.items.filter(item => ["order", "write", "dictation"].includes(item.type)).length, 5 + index);
      assert.equal(new Set(part.sentences.map(([, english]) => english)).size, 5);
      for (const item of part.items) {
        if (item.options) {
          assert.equal(item.options.length, 4);
          assert.ok(item.options.includes(item.answer));
          assert.equal(new Set(item.options).size, 4);
        }
        assert.ok(item.answer);
      }
    });
  }
});

test("los borradores incluyen el vocabulario solicitado", () => {
  const vocabulary = activities.flatMap(activity => activity.parts.map(part => part.vocabulary)).join("; ");
  for (const word of [
    "alto/a", "bajo/a", "simpático/a", "antipático/a", "bonito/a", "guapo/a", "feo/a",
    "bueno/a", "malo/a", "delgado/a", "gordo/a", "rubio/a", "moreno/a", "pelirrojo/a",
    "muchos/as", "pocos/as", "extrovertido/a", "introvertido/a", "grande", "pequeño/a",
    "importante", "irrelevante", "inteligente", "tonto/a", "interesante", "aburrido/a",
    "fácil", "difícil", "joven", "viejo/a", "trabajador/a", "perezoso/a", "muy", "un poco",
    "pero", "como", "el pelo", "los ojos", "la nariz", "la boca", "las orejas", "la barba",
    "el bigote", "los lentes", "blanco/a", "negro/a", "amarillo/a", "rojo/a", "morado/a",
    "azul", "verde", "gris", "rosa", "café/marrón"
  ]) assert.ok(vocabulary.includes(word), word);
});

test("la vista previa se enlaza y sus archivos se incluyen en Pages", () => {
  const root = path.join(__dirname, "..");
  const read = file => fs.readFileSync(path.join(root, file), "utf8");
  assert.match(read("index.html"), /href="adjetivos-vista\.html"/);
  assert.match(read("adjetivos-vista.html"), /Vista previa de borrador/);
  assert.match(read("adjetivos-vista.html"), /no son jugables/);
  const workflow = read(".github/workflows/pages.yml");
  for (const file of ["adjetivos-vista.html", "adjetivos-vista.css", "adjetivos-vista.js", "adjetivos-borrador.js"]) {
    assert.ok(workflow.includes(file), file);
    assert.ok(fs.existsSync(path.join(root, file)), file);
  }
});
