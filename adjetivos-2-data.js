/* Adjetivos descriptivos — Actividad 2: ¿Cómo es tu familia?
   5 partes × 12 ejercicios (misma plantilla que la Actividad 1):
   1 ¿Qué significa? · 2–3 palabras A y B · 4 contraste al oído · 5–6 palabras C y D
   7 relaciona · 8 concordancia · 9 la frase crece (negativa / estructura) · 10 chat (pregunta)
   11 ordenar en español (difícil) · 12 escribir o dictado (difícil)
   Estructuras nuevas: ¿Cómo es…? / ¿Cómo son…?, el plural (son altos), tengo un hermano alto, como (mi padre).
   Se reciclan: adjetivos de la Actividad 1, muy, un poco, y, pero, familia, mascotas, posesivos, tener, también. */
const SECTION_SIZE = 12;
const table = (head, rows) => `<table class="grammar"><thead><tr>${head.map(cell => `<th scope="col">${cell}</th>`).join("")}</tr></thead><tbody>${rows.map(([person, ...cells]) => `<tr><th scope="row">${person}</th>${cells.map(cell => `<td>${cell}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
const GUAPO = table(["","Él (he)","Ella (she)"], [
  ["good-looking","guapo","guapa"],
  ["pretty","bonito","bonita"],
  ["ugly","feo","fea"]
]);
const PLURAL = table(["","Singular","Plural"], [
  ["él","es viejo","son viejos"],
  ["ella","es vieja","son viejas"],
  ["él / ella","es joven","son jóvenes"]
]);
const PELO = table(["","Él","Ella","Plural"], [
  ["blond","rubio","rubia","rubios / rubias"],
  ["dark-haired","moreno","morena","morenos / morenas"],
  ["red-haired","pelirrojo","pelirroja","pelirrojos / pelirrojas"]
]);
const SUSTANTIVO = table(["","Él","Ella"], [
  ["un / una","un hermano alto","una hermana alta"],
  ["plural","dos perros pequeños","dos gatas pequeñas"]
]);
const COMO = table(["Persona","Descripción","como + persona"], [
  ["Mi hermano","es alto","como mi padre"],
  ["Mi hermana","es alta","como mi madre"],
  ["Mis primos","son rubios","como mis tíos"]
]);

const SECTIONS = [
  {title:"¿Cómo es?", emoji:"💁", sub:"¿Cómo es…?, guapo, bonito, feo",
    intro:{title:"Palabras nuevas",
      html:`<p>Ask <b>¿Cómo es…?</b> (What is … like?) to ask for a description. <b>Guapo</b> is for people. <b>Bonito</b> is for people, animals and things.</p>${GUAPO}`,
      examples:["¿Cómo es tu primo? Es guapo.","Mi amiga es bonita.","Su gato no es feo. Es bonito."],
      words:[["¿Cómo es?","What is ... like?","❓"],["guapo","good-looking (male)","😎"],["guapa","good-looking (female)","😎"],["bonito","pretty (male)","🌸"],["bonita","pretty (female)","🌸"],["feo","ugly (male)","👹"],["fea","ugly (female)","👹"]]}},
  {title:"Joven y viejo", emoji:"👵", sub:"joven, viejo, el plural: son jóvenes",
    intro:{title:"Palabras nuevas",
      html:`<p><b>Joven</b> is the same for males and females. For more than one person, use <b>son</b> and add <b>-s</b> or <b>-es</b>: viejo → viejos, joven → jóvenes.</p>${PLURAL}`,
      examples:["Mi hermano es joven.","Mi perro es viejo.","Mis abuelos no son jóvenes. Son viejos."],
      words:[["joven","young","🧒"],["viejo","old (male)","👴"],["vieja","old (female)","👵"],["jóvenes","young (plural)","👫"],["viejos","old (plural)","🧓"]]}},
  {title:"El pelo", emoji:"💇", sub:"rubio, moreno, pelirrojo",
    intro:{title:"Palabras nuevas",
      html:`<p>These adjectives describe hair. <b>Moreno</b> can also mean dark-skinned. They change for masculine, feminine and plural.</p>${PELO}`,
      examples:["Mi hermano es rubio.","Mi amiga es pelirroja.","¿Tu hermana es rubia? No, es morena."],
      words:[["rubio","blond (male)","👱"],["rubia","blond (female)","👱‍♀️"],["moreno","dark-haired (male)","🧔"],["morena","dark-haired (female)","👩"],["pelirrojo","red-haired (male)","🧑‍🦰"],["pelirroja","red-haired (female)","👩‍🦰"]]}},
  {title:"Tengo un hermano alto", emoji:"🧩", sub:"el adjetivo después del nombre",
    intro:{title:"Palabras nuevas",
      html:`<p>With a noun, the adjective goes <b>after</b> the noun: un hermano <b>alto</b>, una familia <b>grande</b>. It still changes with the noun.</p>${SUSTANTIVO}`,
      examples:["Tengo un hermano alto.","Mi tía tiene una gata bonita.","No tengo un perro grande. Tengo un perro pequeño."],
      words:[["un hermano alto","a tall brother","🧍"],["una hermana rubia","a blond sister","👱‍♀️"],["un perro pequeño","a small dog","🐕"],["una familia grande","a big family","👨‍👩‍👧‍👦"]]}},
  {title:"Como mi padre", emoji:"👨‍👦", sub:"como, repaso de la actividad",
    intro:{title:"Palabras nuevas",
      html:`<p>Use <b>como</b> to compare two people: Mi hermano es alto <b>como</b> mi padre (My brother is tall like my father). Careful: <b>¿Cómo es?</b>, with an accent, is a question.</p>${COMO}`,
      examples:["Mi hermano es alto como mi padre.","Mi hermana es alta como mi madre.","Mi perro es pequeño como tu gato."],
      words:[["como","like, as","🟰"]]}}
];

const ITEMS = [
  // Parte 1
  {type:"choice", english:true, q:"¿Qué significa “guapo”?", options:["good-looking","ugly","young","tall"], answer:"good-looking", note:"Guapo = good-looking. Feo = ugly."},
  {type:"order_en", es:"Mi primo es guapo.", answer:"My cousin is good-looking", extra:["ugly","sister"], newWord:"guapo", note:"Guapo = good-looking. Primo is male: guapo."},
  {type:"order_en", es:"Su gato es feo.", answer:"His cat is ugly", extra:["pretty","dog"], newWord:"feo", note:"Feo = ugly. Su = his or her."},
  {type:"listen", audio:"bonita", options:["bonita","bonito","guapa","fea"], answer:"bonita", note:"Bonita = pretty (female). Listen for the a at the end."},
  {type:"order_en", es:"Mi amiga es bonita.", answer:"My friend is pretty", extra:["ugly","brother"], newWord:"bonita", note:"Amiga is female: bonita."},
  {type:"choice", english:true, q:"¿Qué significa “¿Cómo es tu hermana?”?", options:["What is your sister like?","How is your sister?","Where is your sister?","Who is your sister?"], answer:"What is your sister like?", note:"¿Cómo es…? asks for a description: What is … like?"},
  {type:"match", pairs:[["guapo","good-looking (male)"],["bonita","pretty (female)"],["fea","ugly (female)"],["feo","ugly (male)"],["alto","tall (male)"]]},
  {type:"fill", before:"Mi gata es", after:".", noPromptAudio:true, options:["bonita","bonito","guapo"], answer:"bonita", note:"Gata is feminine: bonita. Guapo is for people."},
  {type:"order_en", es:"Mi perro no es feo.", answer:"My dog is not ugly", extra:["pretty","cat"], note:"No es feo = is not ugly."},
  {type:"chat", who:"Diego", says:"¿Cómo es tu primo?", options:["Es guapo y alto.","Es guapa y alta.","Sí, es guapo."], answer:"Es guapo y alto.", note:"¿Cómo es…? asks for a description. Answer with es + adjectives."},
  {type:"order", en:"My cousin (female) is pretty and short.", answer:"Mi prima es bonita y baja", extra:["bonito","bajo"], note:"Prima is female: bonita y baja."},
  {type:"write", q:"Escribe en español: What is your brother like?", answer:"¿Cómo es tu hermano?", note:"What is … like? = ¿Cómo es…? Cómo has an accent in questions."},

  // Parte 2
  {type:"choice", english:true, q:"¿Qué significa “joven”?", options:["young","old","pretty","tall"], answer:"young", note:"Joven = young. Viejo = old."},
  {type:"order_en", es:"Mi hermano es joven.", answer:"My brother is young", extra:["old","sister"], newWord:"joven", note:"Joven = young. It is the same for males and females."},
  {type:"order_en", es:"Mi perro es viejo.", answer:"My dog is old", extra:["young","cat"], newWord:"viejo", note:"Viejo = old. Perro is masculine: viejo."},
  {type:"listen", audio:"Mi gata es vieja.", options:["Mi gata es vieja.","Mi gato es viejo.","Mi gata es joven.","Mis gatas son viejas."], answer:"Mi gata es vieja.", note:"Gata is feminine: vieja."},
  {type:"order_en", es:"Mis amigos son jóvenes.", answer:"My friends are young", extra:["is","old"], newWord:"jóvenes", note:"More than one person: son jóvenes."},
  {type:"order_en", es:"Mis abuelos son viejos.", answer:"My grandparents are old", extra:["is","young"], newWord:"viejos", note:"More than one person: son viejos."},
  {type:"match", pairs:[["joven","young"],["jóvenes","young (plural)"],["vieja","old (female)"],["viejos","old (plural)"],["bonita","pretty (female)"]]},
  {type:"fill", before:"Mis primas son", after:".", noPromptAudio:true, options:["bonitas","bonita","bonitos"], answer:"bonitas", note:"Primas is feminine plural: bonitas."},
  {type:"fill", before:"Mis hermanos", after:" altos.", noPromptAudio:true, options:["son","es","soy"], answer:"son", note:"More than one person: son."},
  {type:"chat", who:"Ana", says:"¿Cómo son tus abuelos?", options:["Son viejos, pero muy guapos.","Es viejo, pero muy guapo.","Son viejas, pero muy guapos."], answer:"Son viejos, pero muy guapos.", note:"¿Cómo son…? = What are … like? Abuelos is plural."},
  {type:"order", en:"My cousins are not old.", answer:"Mis primos no son viejos", extra:["es","vieja"], note:"Plural: mis primos no son viejos."},
  {type:"dictation", audio:"Mis amigos son altos.", note:"Mis amigos son altos = My friends are tall."},

  // Parte 3
  {type:"choice", english:true, q:"¿Qué significa “rubio”?", options:["blond","red-haired","dark-haired","old"], answer:"blond", note:"Rubio = blond. Moreno = dark-haired. Pelirrojo = red-haired."},
  {type:"order_en", es:"Mi hermano es rubio.", answer:"My brother is blond", extra:["dark-haired","sister"], newWord:"rubio", note:"Rubio = blond. Hermano is male: rubio."},
  {type:"order_en", es:"Mi tío es moreno.", answer:"My uncle is dark-haired", extra:["blond","aunt"], newWord:"moreno", note:"Moreno = dark-haired (or dark-skinned)."},
  {type:"listen", audio:"pelirroja", options:["pelirroja","pelirrojo","rubia","morena"], answer:"pelirroja", note:"Pelirroja = red-haired (female)."},
  {type:"order_en", es:"Mi hermana es morena.", answer:"My sister is dark-haired", extra:["blond","brother"], newWord:"morena", note:"Hermana is female: morena."},
  {type:"order_en", es:"Mi amiga es pelirroja.", answer:"My friend is red-haired", extra:["blond","friends"], newWord:"pelirroja", note:"Amiga is female: pelirroja."},
  {type:"match", pairs:[["rubio","blond (male)"],["rubia","blond (female)"],["moreno","dark-haired (male)"],["pelirroja","red-haired (female)"],["joven","young"]]},
  {type:"fill", before:"Mis primas son", after:".", noPromptAudio:true, options:["rubias","rubia","rubios"], answer:"rubias", note:"Primas is feminine plural: rubias."},
  {type:"order_en", es:"Mi padre no es rubio.", answer:"My father is not blond", extra:["dark-haired","mother"], note:"No es rubio = is not blond."},
  {type:"chat", who:"Diego", says:"¿Tu hermana es rubia?", options:["No, no es rubia. Es morena.","No, no es rubio. Es moreno.","Sí, es morena."], answer:"No, no es rubia. Es morena.", note:"Hermana is female: rubia, morena."},
  {type:"order", en:"My cousins (female) are red-haired.", answer:"Mis primas son pelirrojas", extra:["es","pelirroja"], note:"Feminine plural: son pelirrojas."},
  {type:"write", q:"Escribe en español: What is your friend (female) like? She is blond.", answer:"¿Cómo es tu amiga? Es rubia", accept:["¿Cómo es tu amiga? Ella es rubia"], note:"¿Cómo es…? asks for a description."},

  // Parte 4
  {type:"choice", english:true, q:"¿Qué significa “un perro pequeño”?", options:["a small dog","a big dog","the dog is small","a small cat"], answer:"a small dog", note:"The adjective goes after the noun: un perro pequeño."},
  {type:"order_en", es:"Tengo un hermano alto.", answer:"I have a tall brother", extra:["short","sister"], newWord:"un hermano alto", note:"Un hermano alto = a tall brother."},
  {type:"order_en", es:"Mi tía tiene una gata bonita.", answer:"My aunt has a pretty cat", extra:["ugly","dog"], newWord:"una gata bonita", note:"Una gata bonita = a pretty cat."},
  {type:"listen", audio:"Tengo una hermana rubia.", options:["Tengo una hermana rubia.","Tengo un hermano rubio.","Tengo una hermana morena.","Mi hermana es rubia."], answer:"Tengo una hermana rubia.", note:"Una hermana rubia = a blond sister."},
  {type:"order_en", es:"Tenemos dos perros pequeños.", answer:"We have two small dogs", extra:["big","cats"], note:"Plural: dos perros pequeños."},
  {type:"order_en", es:"Mi abuela tiene un gato viejo.", answer:"My grandmother has an old cat", extra:["young","dog"], note:"Un gato viejo = an old cat."},
  {type:"match", pairs:[["un hermano alto","a tall brother"],["una hermana rubia","a blond sister"],["un perro pequeño","a small dog"],["una familia grande","a big family"],["dos gatas bonitas","two pretty cats"]]},
  {type:"fill", before:"Tengo una prima", after:".", noPromptAudio:true, options:["pelirroja","pelirrojo","pelirrojos"], answer:"pelirroja", note:"Una prima is feminine singular: pelirroja."},
  {type:"order_en", es:"No tengo un perro grande.", answer:"I do not have a big dog", extra:["small","cat"], note:"No tengo = I do not have."},
  {type:"chat", who:"Ana", says:"¿Tienes hermanos?", options:["Sí, tengo un hermano alto y rubio.","Sí, tengo un hermano alta y rubia.","Sí, tengo un alto hermano."], answer:"Sí, tengo un hermano alto y rubio.", note:"The adjective follows the noun and agrees with it."},
  {type:"order", en:"I have a small family.", answer:"Tengo una familia pequeña", extra:["pequeño","grande"], note:"Familia is feminine: una familia pequeña."},
  {type:"dictation", audio:"Mi prima también tiene un perro pequeño.", note:"Mi prima también tiene un perro pequeño = My cousin also has a small dog."},

  // Parte 5
  {type:"choice", english:true, q:"¿Qué significa “alto como mi padre”?", options:["tall like my father","tall and my father","tall but my father","very tall, my father"], answer:"tall like my father", note:"Como = like, as."},
  {type:"order_en", es:"Mi hermano es alto como mi padre.", answer:"My brother is tall like my father", extra:["short","mother"], newWord:"como", note:"Como = like."},
  {type:"order_en", es:"Mi perro es pequeño como tu gato.", answer:"My dog is small like your cat", extra:["big","my"], note:"Pequeño como tu gato = small like your cat."},
  {type:"listen", audio:"Mi hermana es alta como mi madre.", options:["Mi hermana es alta como mi madre.","Mi hermana es alta como mi padre.","Mi hermana es baja como mi madre.","Mi hermano es alto como mi madre."], answer:"Mi hermana es alta como mi madre.", note:"Alta como mi madre = tall like my mother."},
  {type:"order_en", es:"Mis primos son rubios como mis tíos.", answer:"My cousins are blond like my uncles", extra:["dark-haired","aunt"], note:"Plural: son rubios."},
  {type:"order_en", es:"Mi abuela es joven y muy bonita.", answer:"My grandmother is young and very pretty", extra:["old","but"], note:"Joven y muy bonita = young and very pretty."},
  {type:"match", pairs:[["como","like"],["¿Cómo es?","What is … like?"],["son","they are"],["jóvenes","young (plural)"],["pelirrojo","red-haired (male)"]]},
  {type:"fill", before:"Mi hermana es morena", after:" mi padre.", noPromptAudio:true, options:["como","pero","muy"], answer:"como", note:"Como = like."},
  {type:"order_en", es:"Mi hermano no es rubio como mi madre.", answer:"My brother is not blond like my mother", extra:["dark-haired","father"], note:"No es rubio como mi madre."},
  {type:"chat", who:"Diego", says:"¿Cómo es tu mamá?", options:["Es morena y bonita, como mi hermana.","Es moreno y bonito, como mi hermana.","Sí, es bonita."], answer:"Es morena y bonita, como mi hermana.", note:"Mamá is female: morena y bonita."},
  {type:"order", en:"My sisters are tall and thin like my mother.", answer:"Mis hermanas son altas y delgadas como mi madre", accept:["Mis hermanas son altas y delgadas como mi mamá"], extra:["altos","es","mamá"], note:"Feminine plural: altas y delgadas."},
  {type:"write", q:"Escribe en español: My friend (female) is red-haired like her mother.", answer:"Mi amiga es pelirroja como su madre", accept:["Mi amiga es pelirroja como su mamá"], note:"Her mother = su madre or su mamá."}
];
