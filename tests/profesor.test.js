const test = require("node:test");
const assert = require("node:assert/strict");
const datos = require("../profesor-datos.js");

const doc = (path, data) => ({ref:{path}, data:() => data});

test("solo incluye documentos general de estudiantes y muestra sus notas por parte", () => {
  const rows = datos.rows([
    doc("estudiantes/a/progreso/general", {email:"a@example.test", avance:{name:"Ana", xp:50, streak:2, last:"2027-01-02",
      done:{"familia-1":{s1:80, s3:90}, "adjetivos-1-v3":{s1:70}}}}),
    doc("estudiantes/a/progreso/operacion-1", {aplicado:true}),
    doc("otros/x/progreso/general", {email:"x@example.test"}),
    doc("estudiantes/b/progreso/general", {nombre:"Beto", puntos:10})
  ]);
  assert.equal(rows.length, 2);
  const ana = Object.fromEntries(datos.headers.map((header, i) => [header, rows[0][i]]));
  assert.equal(ana.Correo, "a@example.test");
  assert.equal(ana["familia-1"], "80 | - | 90 | - | -");
  assert.equal(ana["adjetivos-1"], "70 | - | - | - | -");
  assert.equal(ana["familia-2"], "");
  assert.deepEqual(rows[1].slice(0, 5), ["Beto", "", 0, 0, ""]);
});

test("el CSV escapa comillas y neutraliza fórmulas escritas por estudiantes", () => {
  const csv = datos.csv([['=HYPERLINK("x")', "José, \"Pepe\"", -1]]);
  assert.ok(csv.startsWith("\uFEFF\"Nombre\""));
  assert.equal(csv.split("\r\n")[1], '"\'=HYPERLINK(""x"")","José, ""Pepe""","-1"');
});
