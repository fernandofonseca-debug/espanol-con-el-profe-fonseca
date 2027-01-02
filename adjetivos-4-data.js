/* Adjetivos descriptivos — Actividad 4: Yo creo que…
   5 partes × 12 ejercicios. Frases más largas, con conectores (y, pero, también, muy, un poco, como).
   Cada parte empieza de forma distinta, como en Duolingo:
   P1 elegir la palabra con emoji · P2 escuchar · P3 chat · P4 lectura corta · P5 completar la frase.
   Personajes: Ana (voz de mujer) y Diego (voz de hombre). En los chats, "who" pregunta y "replyWho" responde.
   Estructura nueva: Yo creo que… / Creo que sí / Creo que no.
   Se reciclan: adjetivos de las Actividades 1–3, ser (soy, eres, es, somos, son), ¿Cómo es…? / ¿Cómo eres?,
   plural, tengo un hermano creativo, como, preguntas, negativas, familia, mascotas, posesivos. */
const SECTION_SIZE = 12;
const table = (head, rows) => `<table class="grammar"><thead><tr>${head.map(cell => `<th scope="col">${cell}</th>`).join("")}</tr></thead><tbody>${rows.map(([person, ...cells]) => `<tr><th scope="row">${person}</th>${cells.map(cell => `<td>${cell}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
const INTELIGENTE = table(["","Él","Ella","Plural"], [
  ["intelligent","inteligente","inteligente","inteligentes"],
  ["silly","tonto","tonta","tontos / tontas"]
]);
const TRABAJADOR = table(["","Él","Ella","Plural"], [
  ["hard-working","trabajador","trabajadora","trabajadores / trabajadoras"],
  ["lazy","perezoso","perezosa","perezosos / perezosas"]
]);
const AMABLE = table(["","Él","Ella","Plural"], [
  ["kind","amable","amable","amables"],
  ["generous","generoso","generosa","generosos / generosas"]
]);
const PACIENTE = table(["","Él / ella","Plural"], [
  ["patient","paciente","pacientes"],
  ["impatient","impaciente","impacientes"],
  ["responsible","responsable","responsables"]
]);
const CREATIVO = table(["","Él","Ella","Plural"], [
  ["creative","creativo","creativa","creativos / creativas"],
  ["athletic","deportista","deportista","deportistas"]
]);

const SECTIONS = [
  {title:"Inteligente y tonto", emoji:"🧠", sub:"inteligente, tonto, Yo creo que…",
    intro:{title:"Palabras nuevas",
      html:`<p>Adjectives that end in <b>-e</b>, like <b>inteligente</b>, are the same for males and females: él es inteligente, ella es inteligente. In the plural, add <b>-s</b>: inteligentes. <b>Tonto</b> ends in <b>-o</b>, so it has four forms.</p>${INTELIGENTE}<p>To give your opinion, start with <b>Yo creo que…</b> (I think that…). Short answers: <b>Creo que sí</b> (I think so) and <b>Creo que no</b> (I don't think so).</p>`,
      examples:["Mi hermana es inteligente y también muy simpática.","Yo creo que mi perro no es tonto. Es muy inteligente.","¿Tu abuelo es inteligente? Creo que sí."],
      words:[["inteligente","intelligent","🧠"],["tonto","silly (male)","🤪"],["tonta","silly (female)","🤪"],["Yo creo que…","I think that…","💭"],["Creo que sí","I think so","👍"],["Creo que no","I don't think so","👎"]]}},
  {title:"Trabajador y perezoso", emoji:"💼", sub:"trabajador, trabajadora, perezoso",
    intro:{title:"Palabras nuevas",
      html:`<p>Adjectives that end in <b>-or</b> add <b>-a</b> for females: trabajador → trabajadora. In the plural: trabajadores, trabajadoras. <b>Perezoso</b> ends in <b>-o</b>: perezoso, perezosa, perezosos, perezosas.</p>${TRABAJADOR}`,
      examples:["Mi padre es trabajador y mi madre también es muy trabajadora.","Yo soy trabajadora, pero mi hermano es un poco perezoso.","Yo creo que mi gato es perezoso, pero es muy bonito."],
      words:[["trabajador","hard-working (male)","💼"],["trabajadora","hard-working (female)","💼"],["trabajadores","hard-working (plural)","👷"],["perezoso","lazy (male)","😴"],["perezosa","lazy (female)","😴"]]}},
  {title:"Amable y generoso", emoji:"🎁", sub:"amable, generoso, también",
    intro:{title:"Palabras nuevas",
      html:`<p><b>Amable</b> ends in <b>-e</b>: it is the same for males and females (amable, amables). <b>Generoso</b> ends in <b>-o</b>: generoso, generosa, generosos, generosas. Use <b>también</b> (also) to add more information: Es amable y también generosa.</p>${AMABLE}`,
      examples:["Mi abuela es muy amable y también generosa.","Mis tíos son amables, pero no son muy generosos.","Yo creo que tu hermano es generoso como tu padre."],
      words:[["amable","kind","🤝"],["amables","kind (plural)","🤝"],["generoso","generous (male)","🎁"],["generosa","generous (female)","🎁"],["también","also","➕"]]}},
  {title:"Paciente y responsable", emoji:"⏳", sub:"paciente, impaciente, responsable",
    intro:{title:"Palabras nuevas",
      html:`<p><b>Paciente</b>, <b>impaciente</b> and <b>responsable</b> end in <b>-e</b>: they are the same for males and females, and add <b>-s</b> in the plural. The beginning <b>im-</b> means the opposite: paciente → impaciente.</p>${PACIENTE}`,
      examples:["Mi madre es muy paciente, pero mi padre es un poco impaciente.","Mi hermana es responsable y también muy trabajadora.","Yo creo que no soy impaciente. Soy paciente."],
      words:[["paciente","patient","🧘"],["impaciente","impatient","⏰"],["responsable","responsible","✅"],["responsables","responsible (plural)","✅"]]}},
  {title:"Creativo y deportista", emoji:"🎨", sub:"creativo, deportista, repaso",
    intro:{title:"Palabras nuevas",
      html:`<p><b>Creativo</b> ends in <b>-o</b>: creativo, creativa, creativos, creativas. <b>Deportista</b> ends in <b>-a</b>, but it is the same for males and females: él es deportista, ella es deportista. Plural: deportistas.</p>${CREATIVO}`,
      examples:["Mi hermano es deportista y mi hermana también.","Mi prima es muy creativa, pero no es deportista.","Yo creo que soy creativo, inteligente y un poco impaciente."],
      words:[["creativo","creative (male)","🎨"],["creativa","creative (female)","🎨"],["deportista","athletic","⚽"],["deportistas","athletic (plural)","🏀"]]}}
];

const ITEMS = [
  // Parte 1: inteligente, tonto, Yo creo que… (empieza eligiendo la palabra con emoji)
  {type:"choice", english:true, q:"¿Cómo se dice “intelligent” en español?", options:["🧠 inteligente","🤪 tonto","😊 simpático","🙈 tímido"], answer:"🧠 inteligente", note:"Inteligente = intelligent. It is the same for males and females."},
  {type:"order_en", es:"Mi madre es inteligente y muy simpática.", answer:"My mother is intelligent and very nice", extra:["silly","but"], newWord:"inteligente", note:"Inteligente does not change: mi madre es inteligente, mi padre es inteligente."},
  {type:"order_en", es:"Mi gato es un poco tonto, pero es muy bonito.", answer:"My cat is a little silly but it is very pretty", extra:["intelligent","and"], newWord:"tonto", note:"Tonto = silly. Gato is masculine: tonto."},
  {type:"listen", audio:"Mis amigas son inteligentes y también graciosas.", options:["Mis amigas son inteligentes y también graciosas.","Mis amigas son inteligentes y también serias.","Mis amigos son inteligentes y también graciosos.","Mis amigas no son inteligentes, pero son graciosas."], answer:"Mis amigas son inteligentes y también graciosas.", note:"Plural: inteligentes, graciosas. También = also."},
  {type:"order_en", es:"Yo creo que mi hermano es inteligente.", answer:"I think that my brother is intelligent", extra:["silly","sister"], newWord:"Yo creo que", note:"Yo creo que… = I think that…"},
  {type:"match", pairs:[["inteligente","intelligent"],["tonta","silly (female)"],["Yo creo que…","I think that…"],["Creo que sí","I think so"],["Creo que no","I don't think so"]]},
  {type:"fill", before:"Mi prima no es", after:". Es muy inteligente.", noPromptAudio:true, options:["tonta","tonto","tontas"], answer:"tonta", note:"Prima is female: tonta."},
  {type:"chat", who:"Ana", replyWho:"Diego", says:"Diego, ¿tu perro es inteligente?", options:["Creo que sí. Es muy inteligente y también bueno.","Creo que sí. Eres muy inteligente y también bueno.","Creo que sí. Es muy inteligentes y también buena."], answer:"Creo que sí. Es muy inteligente y también bueno.", note:"The dog (él) → es inteligente, bueno."},
  {type:"order_en", es:"Yo creo que mi primo no es tonto, pero es un poco tímido.", answer:"I think that my cousin is not silly but he is a little shy", extra:["very","sister"], note:"No es tonto = is not silly. Pero = but."},
  {type:"chat", who:"Diego", says:"¿Tus hermanos son inteligentes?", options:["Sí, son inteligentes y también muy divertidos.","Sí, es inteligente y también muy divertido.","Sí, somos inteligentes y también muy divertidas."], answer:"Sí, son inteligentes y también muy divertidos.", note:"Tus hermanos = ellos → son inteligentes, divertidos."},
  {type:"order", en:"I think that my aunt is intelligent and very funny.", answer:"Yo creo que mi tía es inteligente y muy graciosa", accept:["Creo que mi tía es inteligente y muy graciosa"], extra:["gracioso","inteligentes"], note:"Tía is female: graciosa. Inteligente does not change."},
  {type:"write", q:"Escribe en español: I think that my grandfather is intelligent, but a little serious.", answer:"Yo creo que mi abuelo es inteligente, pero un poco serio", accept:["Creo que mi abuelo es inteligente, pero un poco serio"], note:"I think that = yo creo que. A little serious = un poco serio."},

  // Parte 2: trabajador, perezoso (empieza escuchando)
  {type:"listen", audio:"Mi madre es muy trabajadora.", options:["Mi madre es muy trabajadora.","Mi padre es muy trabajador.","Mi madre es muy perezosa.","Mi madre no es trabajadora."], answer:"Mi madre es muy trabajadora.", note:"Trabajador → trabajadora for females."},
  {type:"order_en", es:"Mi padre es trabajador y también muy serio.", answer:"My father is hard-working and also very serious", extra:["lazy","but"], newWord:"trabajador", note:"Trabajador = hard-working. También = also."},
  {type:"order_en", es:"Su hermano es un poco perezoso, pero es muy simpático.", answer:"Her brother is a little lazy but he is very nice", extra:["hard-working","and"], newWord:"perezoso", note:"Perezoso = lazy. Su = his or her."},
  {type:"choice", english:true, q:"¿Qué significa “Mis primas son trabajadoras, pero mi primo es perezoso”?", options:["My cousins (female) are hard-working, but my cousin is lazy.","My cousins are lazy, but my cousin is hard-working.","My cousins (female) are hard-working, and my cousin is too.","My cousin is hard-working, but my cousins are lazy."], answer:"My cousins (female) are hard-working, but my cousin is lazy.", note:"Trabajadoras = hard-working (female plural). Pero = but."},
  {type:"order_en", es:"Yo soy trabajadora, pero mi hermano es un poco perezoso.", answer:"I am hard-working but my brother is a little lazy", extra:["sister","very"], newWord:"trabajadora", note:"A woman or a girl says: soy trabajadora."},
  {type:"fill", before:"Mis abuelos son muy", after:".", noPromptAudio:true, options:["trabajadores","trabajadoras","trabajador"], answer:"trabajadores", note:"Abuelos is masculine plural: trabajadores."},
  {type:"match", pairs:[["trabajador","hard-working (male)"],["trabajadora","hard-working (female)"],["perezosa","lazy (female)"],["perezosos","lazy (plural)"],["también","also"]]},
  {type:"chat", who:"Diego", replyWho:"Ana", says:"Ana, ¿eres perezosa?", options:["No, no soy perezosa. Soy muy trabajadora.","No, no eres perezosa. Eres muy trabajadora.","No, no soy perezoso. Soy muy trabajador."], answer:"No, no soy perezosa. Soy muy trabajadora.", note:"Ana talks about herself: soy… She is female: perezosa, trabajadora."},
  {type:"order_en", es:"Mi perro no es trabajador, pero es muy inteligente.", answer:"My dog is not hard-working but it is very intelligent", extra:["lazy","and"], note:"No es trabajador = is not hard-working."},
  {type:"chat", who:"Ana", replyWho:"Diego", says:"Diego, ¿tu hermana es trabajadora?", options:["Sí, es muy trabajadora y también inteligente.","Sí, es muy trabajador y también inteligente.","Sí, soy muy trabajadora y también inteligente."], answer:"Sí, es muy trabajadora y también inteligente.", note:"Hermana is female: trabajadora. She → es."},
  {type:"order", en:"My father is hard-working, but my uncle is lazy.", answer:"Mi padre es trabajador pero mi tío es perezoso", accept:["Mi papá es trabajador pero mi tío es perezoso"], extra:["trabajadora","perezosa","papá"], note:"Padre and tío are male: trabajador, perezoso."},
  {type:"dictation", audio:"Yo creo que mis primos son perezosos, pero muy divertidos.", note:"I think that my cousins are lazy, but very fun."},

  // Parte 3: amable, generoso, también (empieza con un chat)
  {type:"chat", who:"Ana", replyWho:"Diego", says:"Diego, ¿cómo es tu abuela?", options:["Es muy amable y también generosa.","Es muy amable y también generoso.","Eres muy amable y también generosa."], answer:"Es muy amable y también generosa.", note:"Abuela is female: generosa. Amable does not change."},
  {type:"order_en", es:"Mi abuela es muy amable y también generosa.", answer:"My grandmother is very kind and also generous", extra:["but","lazy"], newWord:"amable", note:"Amable = kind. It is the same for males and females."},
  {type:"order_en", es:"Mis tíos son generosos, pero un poco serios.", answer:"My uncles are generous but a little serious", extra:["kind","very"], newWord:"generosos", note:"Generoso → generosos in the plural."},
  {type:"listen", audio:"amables", options:["amables","amable","generosas","generoso"], answer:"amables", note:"Amables = kind (plural)."},
  {type:"order_en", es:"Tengo una amiga generosa y muy divertida.", answer:"I have a generous and very fun friend", extra:["boring","kind"], note:"The adjectives go after the noun: una amiga generosa y muy divertida."},
  {type:"fill", before:"Mis amigas son", after:" y también muy simpáticas.", noPromptAudio:true, options:["generosas","generosos","generosa"], answer:"generosas", note:"Amigas is feminine plural: generosas."},
  {type:"match", pairs:[["amable","kind"],["amables","kind (plural)"],["generosa","generous (female)"],["generosos","generous (plural)"],["creo que","I think that"]]},
  {type:"choice", english:true, q:"¿Qué significa “Mi hermano es amable, pero no es generoso”?", options:["My brother is kind, but he is not generous.","My brother is kind and generous.","My brother is not kind, but he is generous.","My sister is kind, but she is not generous."], answer:"My brother is kind, but he is not generous.", note:"Pero = but. No es generoso = he is not generous."},
  {type:"order_en", es:"Yo creo que tu padre es muy amable y también generoso.", answer:"I think that your father is very kind and also generous", extra:["my","but"], note:"Tu padre = your father. También = also."},
  {type:"chat", who:"Diego", says:"¿Tus abuelos son generosos?", options:["Sí, son muy generosos y también amables.","Sí, es muy generoso y también amable.","Sí, son muy generosas y también amable."], answer:"Sí, son muy generosos y también amables.", note:"Abuelos is masculine plural: generosos, amables."},
  {type:"order", en:"My cousin (female) is kind and also very generous.", answer:"Mi prima es amable y también muy generosa", extra:["generoso","amables"], note:"Prima is female: generosa. Amable does not change."},
  {type:"write", q:"Escribe en español: My friends are kind, but they are not very generous.", answer:"Mis amigos son amables, pero no son muy generosos", accept:["Mis amigas son amables, pero no son muy generosas"], note:"Plural: amables, generosos. They are not = no son."},

  // Parte 4: paciente, impaciente, responsable (empieza con una lectura)
  {type:"read", english:true, text:"Sofía es la hermana de Diego. Ella es muy responsable y paciente, pero su hermano es un poco impaciente.", q:"¿Cómo es Sofía?", options:["Es responsable y paciente.","Es un poco impaciente.","Es perezosa y tonta."], answer:"Es responsable y paciente.", note:"Sofía es muy responsable y paciente. Diego (her brother) is a little impatient."},
  {type:"order_en", es:"Mi madre es muy paciente, pero mi padre es un poco impaciente.", answer:"My mother is very patient but my father is a little impatient", extra:["and","responsible"], newWord:"paciente", note:"Paciente and impaciente do not change for males and females."},
  {type:"order_en", es:"Mi hermana es responsable y también muy trabajadora.", answer:"My sister is responsible and also very hard-working", extra:["lazy","but"], newWord:"responsable", note:"Responsable = responsible. It does not change."},
  {type:"listen", audio:"Mis primos son impacientes.", options:["Mis primos son impacientes.","Mis primos son pacientes.","Mi primo es impaciente.","Mis primas son responsables."], answer:"Mis primos son impacientes.", note:"Plural: impacientes."},
  {type:"order_en", es:"Yo creo que no soy impaciente.", answer:"I think that I am not impatient", extra:["patient","you"], newWord:"impaciente", note:"Im- means the opposite: paciente → impaciente."},
  {type:"match", pairs:[["paciente","patient"],["impaciente","impatient"],["responsables","responsible (plural)"],["amable","kind"],["perezosa","lazy (female)"]]},
  {type:"fill", before:"Mis hermanas son muy", after:".", noPromptAudio:true, options:["responsables","responsable","impaciente"], answer:"responsables", note:"Hermanas is plural: responsables."},
  {type:"chat", who:"Ana", replyWho:"Diego", says:"Diego, ¿eres paciente?", options:["No mucho. Yo creo que soy un poco impaciente.","No mucho. Yo creo que eres un poco impaciente.","No mucho. Yo creo que son un poco impacientes."], answer:"No mucho. Yo creo que soy un poco impaciente.", note:"Diego talks about himself: soy. No mucho = not much."},
  {type:"order_en", es:"Mi tío no es responsable, pero es muy generoso.", answer:"My uncle is not responsible but he is very generous", extra:["and","kind"], note:"No es responsable = is not responsible."},
  {type:"chat", who:"Diego", says:"¿Tus padres son pacientes?", options:["Mi madre es paciente, pero mi padre no.","Mi madre es pacientes, pero mi padre no.","Yo soy paciente, pero mi padre no."], answer:"Mi madre es paciente, pero mi padre no.", note:"One person: es paciente. Pero mi padre no = but my father is not."},
  {type:"order", en:"My parents are responsible and also very patient.", answer:"Mis padres son responsables y también muy pacientes", extra:["responsable","paciente"], note:"Plural: responsables, pacientes."},
  {type:"dictation", audio:"Mi hermana es responsable, pero un poco impaciente.", note:"My sister is responsible, but a little impatient."},

  // Parte 5: creativo, deportista y repaso (empieza completando la frase)
  {type:"fill", before:"Mi hermano es deportista y mi hermana", after:" es deportista.", noPromptAudio:true, options:["también","pero","muy"], answer:"también", note:"También = also. Deportista is the same for males and females."},
  {type:"order_en", es:"Mi prima es muy creativa, pero no es deportista.", answer:"My cousin is very creative but she is not athletic", extra:["and","lazy"], newWord:"creativa", note:"Creativo → creativa for females."},
  {type:"order_en", es:"Mis amigos son deportistas y también muy trabajadores.", answer:"My friends are athletic and also very hard-working", extra:["but","lazy"], newWord:"deportistas", note:"Deportista → deportistas in the plural."},
  {type:"listen", english:true, audio:"Soy creativa, paciente y un poco deportista.", options:["Habla Ana 👩","Habla Diego 👨"], answer:"Habla Ana 👩", note:"Creativa ends in -a: a woman or a girl is speaking. Deportista and paciente do not tell you."},
  {type:"choice", english:true, q:"¿Qué significa “Yo creo que mi padre es deportista como mi tío”?", options:["I think that my father is athletic like my uncle.","I think that my father is creative like my uncle.","My father thinks that my uncle is athletic.","I think that my uncle is not athletic."], answer:"I think that my father is athletic like my uncle.", note:"Yo creo que = I think that. Como = like."},
  {type:"match", pairs:[["creativo","creative (male)"],["creativa","creative (female)"],["deportista","athletic"],["responsable","responsible"],["generoso","generous (male)"]]},
  {type:"order_en", es:"Tengo un hermano creativo, pero un poco perezoso.", answer:"I have a creative brother but he is a little lazy", extra:["sister","very"], note:"The adjective goes after the noun: un hermano creativo."},
  {type:"chat", who:"Ana", replyWho:"Diego", says:"Diego, ¿cómo eres?", options:["Soy deportista y creativo, pero un poco impaciente.","Soy deportista y creativa, pero un poco impaciente.","Es deportista y creativo, pero un poco impaciente."], answer:"Soy deportista y creativo, pero un poco impaciente.", note:"Diego is male: creativo. About himself: soy."},
  {type:"fill", before:"Mis primas son muy", after:" y también deportistas.", noPromptAudio:true, options:["creativas","creativos","creativa"], answer:"creativas", note:"Primas is feminine plural: creativas."},
  {type:"chat", who:"Diego", says:"¿Cómo es tu mejor amiga?", options:["Es inteligente, deportista y también muy amable.","Es inteligente, deportisto y también muy amable.","Son inteligentes, deportistas y también muy amables."], answer:"Es inteligente, deportista y también muy amable.", note:"Deportista never changes to -o. Tu mejor amiga = one person → es."},
  {type:"order", en:"My sister is creative and athletic, but she is a little impatient.", answer:"Mi hermana es creativa y deportista pero es un poco impaciente", extra:["creativo","impacientes"], note:"Hermana is female: creativa. Deportista and impaciente do not change."},
  {type:"write", q:"Escribe en español: What are you like? I think that I am creative, kind and a little impatient.", answer:"¿Cómo eres? Yo creo que soy creativo, amable y un poco impaciente", accept:["¿Cómo eres? Yo creo que soy creativa, amable y un poco impaciente","¿Cómo eres? Creo que soy creativo, amable y un poco impaciente","¿Cómo eres? Creo que soy creativa, amable y un poco impaciente"], note:"Use creativo or creativa, as you are. Amable and impaciente do not change."}
];
