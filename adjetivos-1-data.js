/* Adjetivos descriptivos — Actividad 1: ¿Cómo es físicamente?
   5 partes × 12 ejercicios. Plantilla de cada parte:
   1 ¿Qué significa? · 2–3 palabras A y B · 4 contraste al oído · 5–6 palabras C y D (femenino)
   7 relaciona · 8 concordancia · 9 la frase crece (negativa / estructura) · 10 chat (pregunta)
   11 ordenar en español (difícil) · 12 escribir o dictado (difícil) */
const SECTION_SIZE = 12;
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
const MUY = table(["","Él (he)","Ella (she)"], [
  ["very tall","muy alto","muy alta"],
  ["a little short","un poco bajo","un poco baja"]
]);
const Y_PERO = table(["","y (and)","pero (but)"], [
  ["él","alto y delgado","pequeño pero gordo"],
  ["ella","alta y delgada","pequeña pero gorda"]
]);

const SECTIONS = [
  {title:"Alto y bajo", emoji:"📏", sub:"alto, alta, bajo, baja",
    intro:{title:"Palabras nuevas",
      html:`<p>Adjectives change with the person: <b>alto</b> for a boy or a man, <b>alta</b> for a girl or a woman.</p>${ALTO}<p>To ask a question, use <b>¿…?</b> To say no, put <b>no</b> before <b>es</b>.</p>`,
      examples:["Mi hermano es alto.","Mi hermana es baja.","¿Tu tío es alto? No, no es alto."],
      words:[["alto","tall (male)","🦒"],["alta","tall (female)","🦒"],["bajo","short (male)","🐭"],["baja","short (female)","🐭"]]}},
  {title:"Grande y pequeño", emoji:"🐘", sub:"grande, pequeño, pequeña",
    intro:{title:"Palabras nuevas",
      html:`<p><b>Grande</b> is the same for masculine and feminine. <b>Pequeño</b> changes: pequeño, pequeña.</p>${GRANDE}`,
      examples:["Nuestra familia es grande.","Mi perro es pequeño.","¿Tu gata es pequeña? No, no es pequeña. Es grande."],
      words:[["grande","big","🐘"],["pequeño","small (male)","🐁"],["pequeña","small (female)","🐁"]]}},
  {title:"Delgado y gordo", emoji:"⚖️", sub:"delgado, delgada, gordo, gorda",
    intro:{title:"Palabras nuevas",
      html:`<p>Two more adjectives that change with the person.</p>${DELGADO}`,
      examples:["Mi tío es delgado.","La gata es gorda.","¿El gato es delgado? No, no es delgado. Es gordo."],
      words:[["delgado","thin (male)","🦩"],["delgada","thin (female)","🦩"],["gordo","fat (male)","🐻"],["gorda","fat (female)","🐻"]]}},
  {title:"Muy y un poco", emoji:"🔎", sub:"muy alto, un poco baja",
    intro:{title:"Palabras nuevas",
      html:`<p><b>Muy</b> (very) and <b>un poco</b> (a little) go before the adjective. The adjective still changes with the person.</p>${MUY}`,
      examples:["Mi abuelo es muy alto.","Mi abuela es un poco baja.","Mi perro no es muy grande."],
      words:[["muy","very","💯"],["un poco","a little","🤏"]]}},
  {title:"Y y pero", emoji:"👨‍👩‍👧", sub:"y, pero: alto y delgado, pequeño pero gordo",
    intro:{title:"Palabras nuevas",
      html:`<p>Use <b>y</b> (and) to add another description. Use <b>pero</b> (but) to show a contrast. Both adjectives change with the person.</p>${Y_PERO}`,
      examples:["Mi hermano es alto y delgado.","Mi perro es pequeño pero gordo.","Mi tía no es alta, pero es muy delgada."],
      words:[["y","and","➕"],["pero","but","↔️"]]}}
];

const ITEMS = [
  // Parte 1: alto y bajo
  {type:"choice", english:true, q:"¿Qué significa “alto”?", options:["tall","short","big","small"], answer:"tall", note:"Alto = tall. Bajo = short."},
  {type:"order_en", es:"Mi hermano es alto.", answer:"My brother is tall", extra:["short","sister"], newWord:"alto", note:"Alto = tall. Hermano is male: alto."},
  {type:"order_en", es:"Mi tío es bajo.", answer:"My uncle is short", extra:["tall","aunt"], newWord:"bajo", note:"Bajo = short. Tío is male: bajo."},
  {type:"listen", audio:"alta", options:["alta","alto","baja","bajo"], answer:"alta", note:"Alta = tall (female). Listen for the a at the end."},
  {type:"order_en", es:"Mi hermana es baja.", answer:"My sister is short", extra:["tall","brother"], newWord:"baja", note:"Hermana is female: baja, with a."},
  {type:"order_en", es:"Mi abuela es alta.", answer:"My grandmother is tall", extra:["short","grandfather"], newWord:"alta", note:"Abuela is female: alta, with a."},
  {type:"match", pairs:[["alto","tall (male)"],["alta","tall (female)"],["bajo","short (male)"],["baja","short (female)"],["mi tío","my uncle"]]},
  {type:"fill", before:"Mi prima es", after:".", noPromptAudio:true, options:["baja","bajo","alto"], answer:"baja", note:"Prima is female: baja."},
  {type:"order_en", es:"Mi hermano no es bajo.", answer:"My brother is not short", extra:["tall","sister"], note:"No es = is not. No goes before es."},
  {type:"chat", who:"Diego", says:"¿Tu hermana es alta?", options:["No, no es alta. Es baja.","No, no es alto. Es bajo.","Sí, es bajo."], answer:"No, no es alta. Es baja.", note:"Hermana is female: alta, baja. To say no: no es."},
  {type:"order", en:"My aunt is not tall.", answer:"Mi tía no es alta", extra:["alto","baja"], note:"Is not = no es. Tía is female: alta."},
  {type:"write", q:"Escribe en español: Is your brother tall?", answer:"¿Tu hermano es alto?", accept:["¿Es alto tu hermano?"], note:"Questions use ¿ at the start and ? at the end. Your brother = tu hermano."},

  // Parte 2: grande y pequeño
  {type:"choice", english:true, q:"¿Qué significa “grande”?", options:["big","small","tall","short"], answer:"big", note:"Grande = big. Pequeño = small."},
  {type:"order_en", es:"Mi perro es pequeño.", answer:"My dog is small", extra:["big","cat"], newWord:"pequeño", note:"Pequeño = small. Perro is masculine: pequeño."},
  {type:"order_en", es:"Nuestra familia es grande.", answer:"Our family is big", extra:["small","my"], newWord:"grande", note:"Grande = big. It does not change: el perro es grande, la familia es grande."},
  {type:"listen", audio:"pequeña", options:["pequeña","pequeño","grande","baja"], answer:"pequeña", note:"Pequeña = small (female)."},
  {type:"order_en", es:"Mi gata es pequeña.", answer:"My cat is small", extra:["big","dog"], newWord:"pequeña", note:"Gata is feminine: pequeña."},
  {type:"order_en", es:"Mi gato es grande.", answer:"My cat is big", extra:["small","dog"], note:"Grande is the same for gato and gata."},
  {type:"match", pairs:[["grande","big"],["pequeño","small (male)"],["pequeña","small (female)"],["alta","tall (female)"],["bajo","short (male)"]]},
  {type:"fill", before:"Mi perro es", after:".", noPromptAudio:true, options:["grande","pequeña","alta"], answer:"grande", note:"Perro is masculine. Grande does not change."},
  {type:"choice", english:true, q:"¿Qué significa “Tu familia no es grande”?", options:["Your family is not big.","Your family is big.","My family is not big.","Your family is not small."], answer:"Your family is not big.", note:"No es = is not. Tu familia = your family."},
  {type:"chat", who:"Ana", says:"¿Tu familia es grande?", options:["No, mi familia es pequeña.","No, mi familia es pequeño.","Sí, es pequeña."], answer:"No, mi familia es pequeña.", note:"Familia is feminine: pequeña."},
  {type:"order", en:"My cat is not small.", answer:"Mi gato no es pequeño", extra:["pequeña","grande"], note:"Is not = no es. Gato is masculine: pequeño."},
  {type:"dictation", audio:"Nuestra familia es grande.", note:"Nuestra familia es grande = Our family is big."},

  // Parte 3: delgado y gordo
  {type:"choice", english:true, q:"¿Qué significa “delgado”?", options:["thin","fat","tall","small"], answer:"thin", note:"Delgado = thin. Gordo = fat."},
  {type:"order_en", es:"Mi tío es delgado.", answer:"My uncle is thin", extra:["fat","aunt"], newWord:"delgado", note:"Delgado = thin. Tío is male: delgado."},
  {type:"order_en", es:"El gato es gordo.", answer:"The cat is fat", extra:["thin","dog"], newWord:"gordo", note:"Gordo = fat. Gato is masculine: gordo."},
  {type:"listen", audio:"Mi tía es delgada.", options:["Mi tía es delgada.","Mi tío es delgado.","Mi tía es gorda.","Mi tía es alta."], answer:"Mi tía es delgada.", note:"Tía is female: delgada."},
  {type:"order_en", es:"Mi abuela es delgada.", answer:"My grandmother is thin", extra:["fat","grandfather"], newWord:"delgada", note:"Abuela is female: delgada."},
  {type:"order_en", es:"La gata es gorda.", answer:"The female cat is fat", extra:["thin","dog"], newWord:"gorda", note:"Gata is feminine: gorda."},
  {type:"match", pairs:[["delgado","thin (male)"],["delgada","thin (female)"],["gordo","fat (male)"],["gorda","fat (female)"],["pequeña","small (female)"]]},
  {type:"fill", before:"Mi tía es", after:".", noPromptAudio:true, options:["delgada","delgado","gordo"], answer:"delgada", note:"Tía is female: delgada."},
  {type:"order_en", es:"Mi gato no es gordo.", answer:"My cat is not fat", extra:["thin","dog"], note:"No es gordo = is not fat."},
  {type:"chat", who:"Diego", says:"¿Tu perro es gordo?", options:["No, no es gordo. Es delgado.","No, no es gorda. Es delgada.","Sí, es delgado."], answer:"No, no es gordo. Es delgado.", note:"Perro is masculine: gordo, delgado."},
  {type:"order", en:"My sister is not fat.", answer:"Mi hermana no es gorda", extra:["gordo","delgado"], note:"Hermana is female: gorda."},
  {type:"write", q:"Escribe en español: Is the cat fat?", answer:"¿El gato es gordo?", accept:["¿Es gordo el gato?"], note:"The cat = el gato. Fat = gordo."},

  // Parte 4: muy y un poco
  {type:"choice", english:true, q:"¿Qué significa “un poco”?", options:["a little","very","small","big"], answer:"a little", note:"Un poco = a little. Muy = very."},
  {type:"order_en", es:"Mi abuelo es muy alto.", answer:"My grandfather is very tall", extra:["little","short"], newWord:"muy", note:"Muy = very. It goes before the adjective: muy alto."},
  {type:"order_en", es:"Mi abuela es un poco baja.", answer:"My grandmother is a little short", extra:["very","tall"], newWord:"un poco", note:"Un poco = a little. It goes before the adjective: un poco baja."},
  {type:"listen", audio:"Nuestro gato es muy pequeño.", options:["Nuestro gato es muy pequeño.","Nuestro gato es un poco pequeño.","Nuestro gato es muy grande.","Nuestra gata es muy pequeña."], answer:"Nuestro gato es muy pequeño.", note:"Muy pequeño = very small."},
  {type:"order_en", es:"Su perro es un poco gordo.", answer:"His dog is a little fat", extra:["very","cat"], note:"Su = his or her. Un poco gordo = a little fat."},
  {type:"order_en", es:"Mi tía es muy delgada.", answer:"My aunt is very thin", extra:["little","fat"], note:"Tía is female: muy delgada."},
  {type:"match", pairs:[["muy alto","very tall"],["un poco bajo","a little short"],["muy pequeña","very small"],["un poco gorda","a little fat"],["muy delgado","very thin"]]},
  {type:"fill", before:"Mi tía es un poco", after:".", noPromptAudio:true, options:["delgada","delgado","gordo"], answer:"delgada", note:"Tía is female: un poco delgada."},
  {type:"order_en", es:"Mi perro no es muy grande.", answer:"My dog is not very big", extra:["little","small"], note:"No es muy grande = is not very big."},
  {type:"chat", who:"Ana", says:"¿Tu abuelo es alto?", options:["No, no es muy alto. Es un poco bajo.","No, no es muy alta. Es un poco baja.","Sí, es un poco baja."], answer:"No, no es muy alto. Es un poco bajo.", note:"Abuelo is male: alto, bajo."},
  {type:"order", en:"My cousin is a little short.", answer:"Mi primo es un poco bajo", extra:["muy","baja"], note:"A little short = un poco bajo. Primo is male."},
  {type:"dictation", audio:"Mi abuela es un poco baja.", note:"Mi abuela es un poco baja = My grandmother is a little short."},

  // Parte 5: y y pero
  {type:"choice", english:true, q:"¿Qué significa “pero”?", options:["but","and","very","a little"], answer:"but", note:"Pero = but. Y = and."},
  {type:"order_en", es:"Mi hermano es alto y delgado.", answer:"My brother is tall and thin", extra:["short","but"], newWord:"y", note:"Y = and. Alto y delgado = tall and thin."},
  {type:"order_en", es:"Mi perro es pequeño pero gordo.", answer:"My dog is small but fat", extra:["and","big"], newWord:"pero", note:"Pero = but. Pequeño pero gordo = small but fat."},
  {type:"listen", audio:"Mi gato es pequeño y gordo.", options:["Mi gato es pequeño y gordo.","Mi gato es pequeño pero gordo.","Mi gata es pequeña y gorda.","Mi gato es grande y gordo."], answer:"Mi gato es pequeño y gordo.", note:"Y = and. Pequeño y gordo = small and fat."},
  {type:"order_en", es:"Mi hermana es alta y delgada.", answer:"My sister is tall and thin", extra:["but","short"], note:"Both adjectives change: alta y delgada."},
  {type:"order_en", es:"Mi tío es alto pero un poco gordo.", answer:"My uncle is tall but a little fat", extra:["and","very"], note:"Pero shows a contrast: tall, but a little fat."},
  {type:"match", pairs:[["y","and"],["pero","but"],["muy","very"],["un poco","a little"],["alto y delgado","tall and thin"]]},
  {type:"fill", before:"Mi perro es pequeño", after:" gordo.", noPromptAudio:true, options:["pero","muy","es"], answer:"pero", note:"Pero = but: small but fat."},
  {type:"fill", before:"Mi hermana no es alta,", after:" es muy delgada.", noPromptAudio:true, options:["pero","muy","un poco"], answer:"pero", note:"She is not tall, but she is very thin: pero."},
  {type:"chat", who:"Diego", says:"¿Tu padre es alto?", options:["Sí, es alto y delgado.","Sí, es alta y delgada.","Sí, es alto y delgada."], answer:"Sí, es alto y delgado.", note:"Padre is male: alto y delgado."},
  {type:"order", en:"My father is tall and thin.", answer:"Mi padre es alto y delgado", accept:["Mi papá es alto y delgado"], extra:["alta","pero","papá"], note:"Padre is male: alto y delgado."},
  {type:"write", q:"Escribe en español: My cat is not big, but it is fat.", answer:"Mi gato no es grande, pero es gordo", accept:["Mi gata no es grande, pero es gorda"], note:"Is not = no es. But = pero."}
];
