const SECTION_SIZE = 10;
const table = (head, rows) => `<table class="grammar"><thead><tr>${head.map(cell => `<th scope="col">${cell}</th>`).join("")}</tr></thead><tbody>${rows.map(([person, ...cells]) => `<tr><th scope="row">${person}</th>${cells.map(cell => `<td>${cell}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
const ALTO = table(["","Él (he)","Ella (she)"], [
  ["tall","alto","alta"],
  ["short","bajo","baja"]
]);
const GRANDE = table(["","Él (he)","Ella (she)"], [
  ["big","grande","grande"],
  ["small","pequeño","pequeña"]
]);
const DELGADO = table(["","Él (he)","Ella (she)"], [
  ["thin","delgado","delgada"],
  ["fat","gordo","gorda"]
]);

const SECTIONS = [
  {title:"Alto y bajo", emoji:"📏", sub:"alto, alta, bajo, baja",
    intro:{title:"Palabras nuevas", html:`<p>Adjectives change with the person: <b>alto</b> for a boy or a man, <b>alta</b> for a girl or a woman. Tap each word to hear it. Then start.</p>${ALTO}`,
      words:[["alto","tall (male)","🦒"],["alta","tall (female)","🦒"],["bajo","short (male)","🐭"],["baja","short (female)","🐭"]]}},
  {title:"Grande y pequeño", emoji:"🐘", sub:"grande, pequeño, pequeña",
    intro:{title:"Palabras nuevas", html:`<p><b>Grande</b> is the same for males and females. <b>Pequeño</b> changes: pequeño, pequeña.</p>${GRANDE}`,
      words:[["grande","big","🐘"],["pequeño","small (male)","🐁"],["pequeña","small (female)","🐁"]]}},
  {title:"Delgado y gordo", emoji:"⚖️", sub:"delgado, delgada, gordo, gorda",
    intro:{title:"Palabras nuevas", html:`<p>Two more adjectives that change with the person. Tap each word to hear it.</p>${DELGADO}`,
      words:[["delgado","thin (male)","🦩"],["delgada","thin (female)","🦩"],["gordo","fat (male)","🐻"],["gorda","fat (female)","🐻"]]}},
  {title:"Muy y un poco", emoji:"🔎", sub:"muy alto, un poco baja",
    intro:{title:"Palabras nuevas", html:"<p><b>Muy</b> and <b>un poco</b> go before the adjective.</p>",
      examples:["Mi abuelo es muy alto.","Mi abuela es un poco baja."],
      words:[["muy","very","💯"],["un poco","a little","🤏"]]}},
  {title:"Y y pero", emoji:"👨‍👩‍👧", sub:"y, pero: alto y delgado, pequeño pero gordo",
    intro:{title:"Palabras nuevas", html:"<p>Use <b>y</b> (and) to add another description. Use <b>pero</b> (but) to show a contrast. Both adjectives change with the person.</p>",
      examples:["Mi hermano es alto y delgado.","Mi perro es pequeño pero gordo."],
      words:[["y","and","➕"],["pero","but","↔️"]]}}
];

const ITEMS = [
  // Parte 1: alto y bajo
  {type:"choice", english:true, q:"¿Qué significa “alto”?", options:["tall","short","big","small"], answer:"tall", note:"Alto = tall. Bajo = short."},
  {type:"order_en", es:"Mi hermano es alto.", answer:"My brother is tall", extra:["short","sister"], newWord:"alto", note:"Alto = tall. Hermano is male, so we use alto."},
  {type:"listen", audio:"Mi hermana es baja.", options:["Mi hermana es baja.","Mi hermano es bajo.","Mi hermana es alta.","Mi abuela es baja."], answer:"Mi hermana es baja.", note:"Baja = short (female). Listen for the a at the end."},
  {type:"fill", before:"Mi hermana es", after:".", noPromptAudio:true, options:["alta","alto","bajo","grande"], answer:"alta", note:"Hermana is female: alta."},
  {type:"order_en", es:"Mi tío es bajo.", answer:"My uncle is short", extra:["tall","aunt"], newWord:"bajo", note:"Bajo = short (male). Tío is male."},
  {type:"match", pairs:[["alto","tall (male)"],["alta","tall (female)"],["bajo","short (male)"],["baja","short (female)"],["mi hermano","my brother"]]},
  {type:"order", en:"My grandmother is short.", answer:"Mi abuela es baja", extra:["bajo","alta"], note:"Abuela is female: baja."},
  {type:"chat", who:"Diego", says:"¿Tu hermana es alta?", options:["No, ella es baja.","No, ella es bajo.","No, él es baja."], answer:"No, ella es baja.", note:"Ella (she) → baja, with a."},
  {type:"write", q:"Escribe en español: My brother is tall.", answer:"Mi hermano es alto", accept:["Él es alto"], note:"My brother = mi hermano. Tall = alto."},
  {type:"dictation", audio:"Mi hermano es alto.", note:"Mi hermano es alto = My brother is tall."},

  // Parte 2: grande y pequeño
  {type:"choice", english:true, q:"¿Qué significa “pequeño”?", options:["small","big","short","tall"], answer:"small", note:"Pequeño = small. Grande = big."},
  {type:"order_en", es:"Mi perro es pequeño.", answer:"My dog is small", extra:["big","cat"], newWord:"pequeño", note:"Pequeño = small. Perro is masculine: pequeño."},
  {type:"order_en", es:"Nuestra familia es grande.", answer:"Our family is big", extra:["small","my"], newWord:"grande", note:"Grande = big. It is the same for masculine and feminine."},
  {type:"listen", audio:"grande", options:["grande","pequeño","pequeña","alto"], answer:"grande", note:"Grande = big."},
  {type:"fill", before:"Mi gata es", after:".", noPromptAudio:true, options:["pequeña","pequeño","bajo","alto"], answer:"pequeña", note:"Gata is feminine: pequeña."},
  {type:"fill", before:"Mi perro es", after:".", noPromptAudio:true, options:["grande","pequeña","alta","baja"], answer:"grande", note:"Perro is masculine. Grande does not change: el perro es grande, la familia es grande."},
  {type:"match", pairs:[["grande","big"],["pequeño","small (male)"],["pequeña","small (female)"],["alto","tall (male)"],["baja","short (female)"]]},
  {type:"order", en:"My cat is small.", answer:"Mi gato es pequeño", extra:["pequeña","grande"], note:"Gato is masculine: pequeño."},
  {type:"chat", who:"Ana", says:"¿Tu familia es grande?", options:["No, mi familia es pequeña.","No, mi familia es pequeño.","No, mi familia es baja."], answer:"No, mi familia es pequeña.", note:"Familia is feminine: pequeña."},
  {type:"write", q:"Escribe en español: My family is big.", answer:"Mi familia es grande", note:"My family = mi familia. Big = grande."},

  // Parte 3: delgado y gordo
  {type:"choice", english:true, q:"¿Qué significa “delgado”?", options:["thin","fat","tall","small"], answer:"thin", note:"Delgado = thin. Gordo = fat."},
  {type:"order_en", es:"Mi tío es delgado.", answer:"My uncle is thin", extra:["fat","aunt"], newWord:"delgado", note:"Delgado = thin. Tío is male: delgado."},
  {type:"order_en", es:"El gato es gordo.", answer:"The cat is fat", extra:["thin","dog"], newWord:"gordo", note:"Gordo = fat. Gato is masculine: gordo."},
  {type:"listen", audio:"Mi tía es delgada.", options:["Mi tía es delgada.","Mi tío es delgado.","Mi tía es gorda.","Mi tía es alta."], answer:"Mi tía es delgada.", note:"Tía is female: delgada."},
  {type:"fill", before:"La gata es", after:".", noPromptAudio:true, options:["gorda","gordo","delgado","bajo"], answer:"gorda", note:"Gata is feminine: gorda."},
  {type:"match", pairs:[["delgado","thin (male)"],["delgada","thin (female)"],["gordo","fat (male)"],["gorda","fat (female)"],["pequeño","small (male)"]]},
  {type:"order", en:"My aunt is thin.", answer:"Mi tía es delgada", extra:["delgado","gorda"], note:"Tía is female: delgada."},
  {type:"chat", who:"Diego", says:"¿Tu perro es gordo?", options:["No, mi perro es delgado.","No, mi perro es delgada.","No, mi perro es alta."], answer:"No, mi perro es delgado.", note:"Perro is masculine: delgado."},
  {type:"write", q:"Escribe en español: The cat is fat.", answer:"El gato es gordo", note:"The cat = el gato. Fat = gordo."},
  {type:"dictation", audio:"La gata es gorda.", note:"La gata es gorda = The female cat is fat."},

  // Parte 4: muy y un poco
  {type:"choice", english:true, q:"¿Qué significa “un poco”?", options:["a little","very","small","big"], answer:"a little", note:"Un poco = a little. Muy = very."},
  {type:"order_en", es:"Mi abuelo es muy alto.", answer:"My grandfather is very tall", extra:["little","short"], newWord:"muy", note:"Muy = very. It goes before the adjective: muy alto."},
  {type:"order_en", es:"Mi abuela es un poco baja.", answer:"My grandmother is a little short", extra:["very","tall"], newWord:"un poco", note:"Un poco = a little. It goes before the adjective: un poco baja."},
  {type:"listen", audio:"Nuestro gato es muy pequeño.", options:["Nuestro gato es muy pequeño.","Nuestro gato es un poco pequeño.","Nuestro gato es muy grande.","Nuestra gata es muy pequeña."], answer:"Nuestro gato es muy pequeño.", note:"Muy pequeño = very small."},
  {type:"fill", before:"Mi tía es un poco", after:".", noPromptAudio:true, options:["delgada","delgado","muy","gordo"], answer:"delgada", note:"Tía is female: un poco delgada."},
  {type:"order", en:"My cousin is a little short.", answer:"Mi primo es un poco bajo", extra:["muy","baja"], note:"A little short = un poco bajo. Primo is male."},
  {type:"match", pairs:[["muy alto","very tall"],["un poco bajo","a little short"],["muy pequeña","very small"],["un poco gorda","a little fat"],["muy delgado","very thin"]]},
  {type:"chat", who:"Ana", says:"¿Tu abuelo es alto?", options:["Sí, es muy alto.","Sí, es muy alta.","Sí, es un poco baja."], answer:"Sí, es muy alto.", note:"Abuelo is male: muy alto."},
  {type:"write", q:"Escribe en español: My dog is very small.", answer:"Mi perro es muy pequeño", note:"Very small = muy pequeño."},
  {type:"dictation", audio:"Su perro es un poco gordo.", note:"Su perro es un poco gordo = His / her dog is a little fat."},

  // Parte 5: y y pero
  {type:"order_en", es:"Mi hermano es alto y delgado.", answer:"My brother is tall and thin", extra:["short","fat"], newWord:"y", note:"Y = and. Alto y delgado = tall and thin."},
  {type:"listen", audio:"Mi gato es pequeño y gordo.", options:["Mi gato es pequeño y gordo.","Mi gato es grande y gordo.","Mi gata es pequeña y gorda.","Mi gato es pequeño y delgado."], answer:"Mi gato es pequeño y gordo.", note:"Pequeño y gordo = small and fat."},
  {type:"fill", before:"Mi perro es pequeño", after:" gordo.", noPromptAudio:true, options:["pero","muy","es","mi"], answer:"pero", newWord:"pero", note:"Pero = but. Mi perro es pequeño pero gordo = My dog is small but fat."},
  {type:"order", en:"My father is tall and thin.", answer:"Mi padre es alto y delgado", accept:["Mi papá es alto y delgado"], extra:["alta","gordo","papá"], note:"Padre is male: alto y delgado."},
  {type:"choice", english:true, q:"¿Qué significa “Mi tío es alto pero un poco gordo”?", options:["My uncle is tall but a little fat.","My uncle is tall and a little fat.","My aunt is tall but a little fat.","My uncle is short but a little fat."], answer:"My uncle is tall but a little fat.", note:"Pero = but. Y = and."},
  {type:"chat", who:"Diego", says:"¿Tu perro es grande?", options:["No, es pequeño pero muy gordo.","No, es pequeña pero muy gorda.","No, es pequeño pero muy gorda."], answer:"No, es pequeño pero muy gordo.", note:"Perro is masculine: pequeño pero gordo."},
  {type:"order", en:"My grandmother is short but very thin.", answer:"Mi abuela es baja pero muy delgada", extra:["y","delgado"], note:"But = pero. Abuela is female: baja pero muy delgada."},
  {type:"write", q:"Escribe en español: My sister is tall and thin.", answer:"Mi hermana es alta y delgada", note:"Hermana is female: alta y delgada."},
  {type:"write", q:"Escribe en español: My cat is small but fat.", answer:"Mi gato es pequeño pero gordo", accept:["Mi gata es pequeña pero gorda"], note:"But = pero. Small but fat = pequeño pero gordo."},
  {type:"dictation", audio:"Mi padre es alto y delgado.", note:"Mi padre es alto y delgado = My father is tall and thin."}
];
