/* Adjetivos descriptivos — Actividad 3: ¿Cómo eres? */
const SECTION_SIZE = 12;
const table = (head, rows) => `<table class="grammar"><thead><tr>${head.map(cell => `<th scope="col">${cell}</th>`).join("")}</tr></thead><tbody>${rows.map(([person, ...cells]) => `<tr><th scope="row">${person}</th>${cells.map(cell => `<td>${cell}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
const SIMPATICO = table(["","Él (he)","Ella (she)"], [
  ["nice","simpático","simpática"],
  ["unpleasant","antipático","antipática"],
  ["Yo soy…","Yo soy simpático.","Yo soy simpática."]
]);
const ERES = table(["Persona","Ser","Ejemplo"], [
  ["yo","soy","Yo soy bueno / buena."],
  ["tú","eres","Tú eres bueno / buena."],
  ["él, ella","es","El perro es malo."]
]);
const SER = table(["Persona","Ser","Ejemplo"], [
  ["yo","soy","Soy tímido / tímida."],
  ["tú","eres","Eres extrovertido / extrovertida."],
  ["él, ella","es","Es tímido / tímida."],
  ["nosotros, nosotras","somos","Somos tímidos / tímidas."],
  ["ellos, ellas","son","Son extrovertidos / extrovertidas."]
]);
const PLURAL = table(["","Masculino","Femenino"], [
  ["nosotros / nosotras","Somos serios.","Somos serias."],
  ["ellos / ellas","Son graciosos.","Son graciosas."],
  ["grupo mixto","Ana y Diego son graciosos.","—"]
]);
const FORMAS = table(["El adjetivo termina en…","Formas","Ejemplo"], [
  ["-o","4: -o, -a, -os, -as","divertido, divertida, divertidos, divertidas"],
  ["-e","2: igual para él y ella + -s","grande, grandes"],
  ["consonante","2: igual para él y ella + -es","joven, jóvenes"]
]);

const SECTIONS = [
  {title:"¿Cómo eres?", emoji:"🙋", sub:"¿Cómo eres? Yo soy…, simpático, antipático",
    intro:{title:"Palabras nuevas",
      html:`<p>Ask <b>¿Cómo eres?</b> (What are you like?). Answer with <b>Yo soy…</b> (I am…). You can also just say <b>Soy…</b></p><p>Adjectives that end in <b>-o</b> change: <b>-o</b> for a boy or a man, <b>-a</b> for a girl or a woman. A girl says <b>Soy simpática</b>. A boy says <b>Soy simpático</b>.</p>${SIMPATICO}`,
      examples:["¿Cómo eres? Yo soy simpático.","Yo soy simpática.","Mi primo es un poco antipático."],
      words:[["¿Cómo eres?","What are you like?","❓"],["soy","I am","🙋"],["simpático","nice (male)","😊"],["simpática","nice (female)","😊"],["antipático","unpleasant (male)","😒"],["antipática","unpleasant (female)","😒"]]}},
  {title:"Bueno y malo", emoji:"😇", sub:"tú eres, bueno, malo",
    intro:{title:"Palabras nuevas",
      html:`<p>To describe the person you are talking to, use <b>tú eres</b> (you are). <b>Bueno</b> and <b>malo</b> also end in <b>-o</b>, so they change: bueno, buena, malo, mala. For pets, <b>malo</b> often means naughty.</p>${ERES}`,
      examples:["Tú eres buena, Ana.","Mi amigo es bueno.","El perro es malo."],
      words:[["eres","you are","👉"],["bueno","good (male)","😇"],["buena","good (female)","😇"],["malo","bad (male)","😈"],["mala","bad (female)","😈"]]}},
  {title:"Tímido y extrovertido", emoji:"🙈", sub:"el verbo ser: soy, eres, es, somos, son",
    intro:{title:"Palabras nuevas",
      html:`<p>Here is the whole verb <b>ser</b> (to be). <b>Tímido</b> always keeps the accent on the í: tímido, tímida, tímidos, tímidas. <b>Extrovertido</b> changes in the same way.</p>${SER}`,
      examples:["Soy tímida, pero mi hermano es extrovertido.","Yo soy extrovertido.","Mis primas son extrovertidas."],
      words:[["tímido","shy (male)","🙈"],["tímida","shy (female)","🙈"],["extrovertido","outgoing (male)","🎉"],["extrovertida","outgoing (female)","🎉"],["somos","we are","👫"],["son","they are","👥"]]}},
  {title:"Serio y gracioso", emoji:"😂", sub:"nosotros somos, ellos son",
    intro:{title:"Palabras nuevas",
      html:`<p>In the plural, adjectives that end in <b>-o</b> add <b>-s</b>: serios, serias. For a group of only women or girls, use <b>-as</b>. For a mixed group, use <b>-os</b>: Ana y Diego son graciosos.</p>${PLURAL}`,
      examples:["Mis amigas y yo somos graciosas.","Nosotros somos serios.","Ana y Diego son graciosos."],
      words:[["serio","serious (male)","😐"],["seria","serious (female)","😐"],["gracioso","funny (male)","😂"],["graciosa","funny (female)","😂"],["nosotros somos","we are","👬"]]}},
  {title:"Divertido y aburrido", emoji:"🎈", sub:"repaso: apariencia y personalidad",
    intro:{title:"Palabras nuevas",
      html:`<p>Remember the rule: adjectives that end in <b>-o</b> have four forms. Adjectives that end in <b>-e</b> or in a consonant are the same for males and females and only change in the plural. Now you can describe someone completely: appearance and personality.</p>${FORMAS}`,
      examples:["Mi hermana es alta, divertida y un poco seria.","Mi papá es muy divertido, pero mi tío es aburrido.","¿Cómo son tus amigos? Son simpáticos y divertidos."],
      words:[["divertido","fun (male)","🎈"],["divertida","fun (female)","🎈"],["aburrido","boring (male)","🥱"],["aburrida","boring (female)","🥱"]]}}
];

const ITEMS = [
  {type:"choice", english:true, q:"¿Qué significa “simpático”?", options:["nice","unpleasant","shy","funny"], answer:"nice", note:"Simpático = nice. Antipático = unpleasant."},
  {type:"order_en", es:"Mi amigo es simpático.", answer:"My friend is nice", extra:["unpleasant","sister"], newWord:"simpático", note:"Simpático = nice. Amigo is male: simpático."},
  {type:"order_en", es:"Mi primo es un poco antipático.", answer:"My cousin is a little unpleasant", extra:["very","nice"], newWord:"antipático", note:"Antipático = unpleasant. Un poco = a little."},
  {type:"listen", english:true, audio:"Yo soy simpática.", options:["Habla Ana 👩","Habla Diego 👨"], answer:"Habla Ana 👩", note:"Simpática ends in -a: a woman or a girl is speaking."},
  {type:"order_en", es:"Mi hermana es muy simpática.", answer:"My sister is very nice", extra:["unpleasant","brother"], newWord:"simpática", note:"Hermana is female: simpática."},
  {type:"choice", english:true, q:"¿Qué significa “¿Cómo eres?”?", options:["What are you like?","What is he like?","How are you?","Who are you?"], answer:"What are you like?", note:"¿Cómo eres? = What are you like? ¿Cómo es? = What is he / she like?"},
  {type:"match", pairs:[["simpático","nice (male)"],["simpática","nice (female)"],["antipática","unpleasant (female)"],["¿Cómo eres?","What are you like?"],["soy","I am"]]},
  {type:"fill", before:"Mi tía no es antipática. Es", after:".", noPromptAudio:true, options:["simpática","simpático","simpáticos"], answer:"simpática", note:"Tía is female: no es antipática, es simpática."},
  {type:"chat", who:"Diego", replyWho:"Ana", says:"¿Cómo eres, Ana?", options:["Soy simpática y alta.","Eres simpática y alta.","Es simpática y alta."], answer:"Soy simpática y alta.", note:"Ana talks about herself: soy (I am)."},
  {type:"chat", who:"Ana", replyWho:"Diego", says:"¿Cómo eres, Diego?", options:["Soy simpático y un poco bajo.","Eres simpático y un poco bajo.","Somos simpáticos."], answer:"Soy simpático y un poco bajo.", note:"Diego talks about himself: soy simpático."},
  {type:"order", en:"I am nice, but my brother is unpleasant.", answer:"Soy simpático pero mi hermano es antipático", accept:["Soy simpática pero mi hermano es antipático"], extra:["simpática","eres"], note:"I am = soy."},
  {type:"write", q:"Escribe en español: What are you like? I am nice.", answer:"¿Cómo eres? Soy simpático", accept:["¿Cómo eres? Soy simpática","¿Cómo eres? Yo soy simpático","¿Cómo eres? Yo soy simpática","¿Cómo eres tú? Soy simpático","¿Cómo eres tú? Soy simpática"], note:"What are you like? = ¿Cómo eres?"},

  {type:"choice", english:true, q:"¿Qué significa “malo”?", options:["bad","good","boring","serious"], answer:"bad", note:"Malo = bad. Bueno = good."},
  {type:"order_en", es:"Mi amigo es bueno.", answer:"My friend is good", extra:["bad","sister"], newWord:"bueno", note:"Bueno = good."},
  {type:"order_en", es:"El perro es malo.", answer:"The dog is bad", extra:["good","cat"], newWord:"malo", note:"Malo = bad."},
  {type:"listen", audio:"Mi amiga es buena.", options:["Mi amiga es buena.","Mi amigo es bueno.","Mi amiga es mala.","Mis amigas son buenas."], answer:"Mi amiga es buena.", note:"Amiga is female: buena."},
  {type:"order_en", es:"Tú eres buena, Ana.", answer:"You are good Ana", extra:["bad","is"], newWord:"eres", note:"Tú eres = you are."},
  {type:"order_en", es:"Mi gata es mala.", answer:"My cat is bad", extra:["good","dog"], newWord:"mala", note:"Gata is feminine: mala."},
  {type:"match", pairs:[["bueno","good (male)"],["mala","bad (female)"],["eres","you are"],["es","he / she is"],["soy","I am"]]},
  {type:"fill", before:"Ana, tú", after:" muy buena.", noPromptAudio:true, options:["eres","es","soy"], answer:"eres", note:"Tú (you) → eres."},
  {type:"chat", who:"Ana", replyWho:"Diego", says:"Diego, ¿tu perro es bueno?", options:["No, es un poco malo.","No, eres un poco malo.","No, soy un poco malo."], answer:"No, es un poco malo.", note:"The dog (él) → es."},
  {type:"chat", who:"Diego", says:"¿Cómo es tu gata?", options:["Es bonita y muy buena.","Eres bonita y muy buena.","Soy bonita y muy buena."], answer:"Es bonita y muy buena.", note:"The cat (ella) → es."},
  {type:"order", en:"You are not bad.", answer:"Tú no eres malo", accept:["Tú no eres mala","No eres malo","No eres mala"], extra:["es","mala"], note:"You are not = tú no eres."},
  {type:"dictation", audio:"Mis amigas son buenas.", note:"Mis amigas son buenas = My friends (female) are good."},

  {type:"choice", english:true, q:"¿Qué significa “tímido”?", options:["shy","outgoing","funny","serious"], answer:"shy", note:"Tímido = shy."},
  {type:"order_en", es:"Mi hermano es extrovertido.", answer:"My brother is outgoing", extra:["shy","sister"], newWord:"extrovertido", note:"Extrovertido = outgoing."},
  {type:"order_en", es:"Mi tío es tímido.", answer:"My uncle is shy", extra:["outgoing","aunt"], newWord:"tímido", note:"Tímido = shy."},
  {type:"listen", english:true, audio:"Soy extrovertida.", options:["Habla Ana 👩","Habla Diego 👨"], answer:"Habla Ana 👩", note:"Extrovertida ends in -a."},
  {type:"order_en", es:"Ana es tímida, pero muy simpática.", answer:"Ana is shy but very nice", extra:["outgoing","and"], newWord:"tímida", note:"Ana is female: tímida."},
  {type:"order_en", es:"Mis primas son extrovertidas.", answer:"My cousins are outgoing", extra:["is","shy"], newWord:"extrovertidas", note:"Feminine plural: son extrovertidas."},
  {type:"match", pairs:[["tímido","shy (male)"],["tímida","shy (female)"],["extrovertido","outgoing (male)"],["somos","we are"],["son","they are"]]},
  {type:"fill", before:"Mis hermanos y yo", after:" tímidos.", noPromptAudio:true, options:["somos","son","soy"], answer:"somos", note:"Mis hermanos y yo = nosotros → somos."},
  {type:"chat", who:"Diego", replyWho:"Ana", says:"Ana, ¿eres tímida?", options:["No, no soy tímida. Soy extrovertida.","No, no eres tímida. Eres extrovertida.","No, no es tímida. Es extrovertida."], answer:"No, no soy tímida. Soy extrovertida.", note:"Ana answers about herself."},
  {type:"chat", who:"Ana", replyWho:"Diego", says:"¿Tus hermanos son tímidos?", options:["Sí, son un poco tímidos.","Sí, somos un poco tímidos.","Sí, es un poco tímido."], answer:"Sí, son un poco tímidos.", note:"Tus hermanos = ellos → son."},
  {type:"order", en:"I am not shy.", answer:"Yo no soy tímido", accept:["Yo no soy tímida","No soy tímido","No soy tímida"], extra:["eres","tímida"], note:"I am not = yo no soy."},
  {type:"write", q:"Escribe en español: My sister is shy like my mother.", answer:"Mi hermana es tímida como mi madre", accept:["Mi hermana es tímida como mi mamá"], note:"Hermana is female: tímida."},

  {type:"choice", english:true, q:"¿Qué significa “gracioso”?", options:["funny","serious","boring","bad"], answer:"funny", note:"Gracioso = funny."},
  {type:"order_en", es:"Mi padre es serio.", answer:"My father is serious", extra:["funny","mother"], newWord:"serio", note:"Serio = serious."},
  {type:"order_en", es:"Mi primo es muy gracioso.", answer:"My cousin is very funny", extra:["serious","little"], newWord:"gracioso", note:"Gracioso = funny."},
  {type:"listen", audio:"Mi abuela es seria.", options:["Mi abuela es seria.","Mi abuelo es serio.","Mi abuela es graciosa.","Mis abuelas son serias."], answer:"Mi abuela es seria.", note:"Abuela is female: seria."},
  {type:"order_en", es:"Nosotros somos graciosos.", answer:"We are funny", extra:["serious","they"], newWord:"somos", note:"Nosotros somos = we are."},
  {type:"order_en", es:"Mis tías no son serias.", answer:"My aunts are not serious", extra:["funny","is"], newWord:"serias", note:"Feminine plural: no son serias."},
  {type:"match", pairs:[["serio","serious (male)"],["graciosa","funny (female)"],["graciosos","funny (plural)"],["nosotros somos","we are"],["ellos son","they are"]]},
  {type:"fill", before:"Ana y Diego son", after:"." , noPromptAudio:true, options:["graciosos","graciosas","gracioso"], answer:"graciosos", note:"A mixed group uses graciosos."},
  {type:"chat", who:"Ana", replyWho:"Diego", says:"¿Cómo son tus padres?", options:["Mi padre es serio, pero mi madre es graciosa.","Mi padre es seria, pero mi madre es gracioso.","Somos serios y graciosos."], answer:"Mi padre es serio, pero mi madre es graciosa.", note:"Padre → serio. Madre → graciosa."},
  {type:"chat", who:"Diego", says:"¿Tus amigos y tú son serios?", options:["No, somos muy graciosos.","No, son muy graciosos.","No, soy muy gracioso."], answer:"No, somos muy graciosos.", note:"Tus amigos y tú = nosotros."},
  {type:"order", en:"My friends (female) and I are funny.", answer:"Mis amigas y yo somos graciosas", extra:["son","graciosos"], note:"Mis amigas y yo = nosotras."},
  {type:"dictation", audio:"Nosotros somos serios, pero muy simpáticos.", note:"Nosotros somos serios, pero muy simpáticos."},

  {type:"choice", english:true, q:"¿Qué significa “aburrido”?", options:["boring","fun","funny","lazy"], answer:"boring", note:"Aburrido = boring."},
  {type:"order_en", es:"Mi hermana es divertida.", answer:"My sister is fun", extra:["boring","brother"], newWord:"divertida", note:"Divertida = fun."},
  {type:"order_en", es:"Mi primo no es aburrido.", answer:"My cousin is not boring", extra:["fun","sister"], newWord:"aburrido", note:"Aburrido = boring."},
  {type:"listen", english:true, audio:"Soy divertido, pero un poco serio.", options:["Habla Ana 👩","Habla Diego 👨"], answer:"Habla Diego 👨", note:"Divertido and serio end in -o."},
  {type:"order_en", es:"Mis amigos son divertidos y muy graciosos.", answer:"My friends are fun and very funny", extra:["boring","is"], note:"Plural: divertidos, graciosos."},
  {type:"order_en", es:"Tengo un perro divertido.", answer:"I have a fun dog", extra:["boring","cat"], note:"Adjective after the noun."},
  {type:"match", pairs:[["divertido","fun (male)"],["aburrida","boring (female)"],["gracioso","funny (male)"],["tímida","shy (female)"],["simpáticos","nice (plural)"]]},
  {type:"fill", before:"Mi tía no es aburrida. Es", after:".", noPromptAudio:true, options:["divertida","divertido","divertidas"], answer:"divertida", note:"Tía is female: divertida."},
  {type:"chat", who:"Diego", says:"¿Cómo es tu hermana?", options:["Es morena, alta y muy divertida.","Es moreno, alto y muy divertido.","Eres morena, alta y muy divertida."], answer:"Es morena, alta y muy divertida.", note:"Hermana is female."},
  {type:"chat", who:"Ana", replyWho:"Diego", says:"Diego, ¿cómo es tu mejor amigo?", options:["Es alto, rubio y un poco tímido, pero muy gracioso.","Es alta, rubia y un poco tímida, pero muy graciosa.","Soy alto, rubio y un poco tímido, pero muy gracioso."], answer:"Es alto, rubio y un poco tímido, pero muy gracioso.", note:"Mejor amigo is male."},
  {type:"order", en:"My brother is tall and fun, but a little shy.", answer:"Mi hermano es alto y divertido pero un poco tímido", extra:["alta","tímida"], note:"Hermano is male."},
  {type:"write", q:"Escribe en español: What are you like? I am tall, fun and a little serious.", answer:"¿Cómo eres? Soy alto, divertido y un poco serio", accept:["¿Cómo eres? Soy alta, divertida y un poco seria","¿Cómo eres? Yo soy alto, divertido y un poco serio","¿Cómo eres? Yo soy alta, divertida y un poco seria"], note:"Use -o or -a, as you are."}
];
