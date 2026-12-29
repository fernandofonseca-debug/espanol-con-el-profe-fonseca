const SECTION_SIZE = 10;
const table = (head, rows) => `<table class="grammar"><thead><tr>${head.map(cell => `<th scope="col">${cell}</th>`).join("")}</tr></thead><tbody>${rows.map(([person, ...cells]) => `<tr><th scope="row">${person}</th>${cells.map(cell => `<td>${cell}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
const POSSESSIVES = table(["Persona","Singular","Plural"], [
  ["yo","mi","mis"],
  ["tú","tu","tus"],
  ["él, ella, usted","su","sus"],
  ["nosotros, nosotras","nuestro, nuestra","nuestros, nuestras"],
  ["ellos, ellas, ustedes","su","sus"]
]);
const TENER = table(["Persona","Tener"], [
  ["yo","tengo"],
  ["tú","tienes"],
  ["él, ella, usted","tiene"],
  ["nosotros, nosotras","tenemos"],
  ["ellos, ellas, ustedes","tienen"]
]);
const SECTIONS = [
  {title:"Mis mascotas", emoji:"🐾", sub:"mascota, perro, gato",
    intro:{title:"Palabras nuevas", html:"<p>Tap each word to hear it. Then start.</p>", words:[["la mascota","pet","🐾"],["el perro","dog","🐶"],["el gato","cat","🐱"]]}},
  {title:"Su mascota", emoji:"🐶", sub:"su, sus, tiene",
    intro:{title:"Los posesivos", html:`<p>Use su with one thing and sus with more than one.</p>${POSSESSIVES}`, words:[["su gato","his, her or their cat","🐱"],["sus gatos","his, her or their cats","🐈"]]}},
  {title:"Nosotros tenemos", emoji:"🏡", sub:"tenemos, mis, solamente",
    intro:{title:"El verbo tener", html:`<p>Tenemos means we have.</p>${TENER}`, words:[["tenemos","we have","🏡"]]}},
  {title:"Ellos tienen", emoji:"👨‍👩‍👧", sub:"tienen, sus, suegros, abuelos",
    intro:{title:"Palabra nueva", html:"<p>Tienen means they have. You also use it with ustedes.</p>", words:[["tienen","they have","👥"]]}},
  {title:"Reto de la familia", emoji:"🏆", sub:"repaso: familia, mascotas, tener, posesivos"}
];

const ITEMS = [
  // Parte 1: mascotas con tengo y tienes
  {type:"choice", english:true, q:"¿Qué significa “la mascota”?", options:["pet","dog","cat","family"], answer:"pet", note:"La mascota = pet."},
  {type:"listen", audio:"el gato", options:["el gato","el perro","la mascota","los gatos"], answer:"el gato", note:"El gato = cat."},
  {type:"match", pairs:[["el perro","dog"],["el gato","cat"],["la mascota","pet"],["la hermana","sister"],["el cuñado","brother-in-law"]]},
  {type:"fill", before:"Yo", after:" un perro.", noPromptAudio:true, options:["tengo","tienes","tiene","soy"], answer:"tengo", note:"With yo, use tengo."},
  {type:"order", en:"I have a dog.", answer:"Yo tengo un perro", extra:["gato","tienes"], note:"Perro = dog."},
  {type:"fill", before:"¿Tú", after:" un gato?", noPromptAudio:true, options:["tienes","tengo","tiene","eres"], answer:"tienes", note:"With tú, use tienes."},
  {type:"chat", who:"Diego", says:"¿Tienes mascotas?", options:["Sí, tengo un perro.","Sí, es mi hermano.","Sí, tienes un gato."], answer:"Sí, tengo un perro.", note:"Answer ¿Tienes...? with tengo."},
  {type:"order", en:"I also have a cat.", answer:"Yo también tengo un gato", extra:["perro","solamente"], note:"También = also."},
  {type:"order_en", es:"Mi perro se llama Max.", answer:"My dog is called Max", extra:["cat","your"], note:"Mi perro = my dog."},
  {type:"write", q:"Escribe en español: I have a cat.", answer:"Tengo un gato", accept:["Yo tengo un gato"], note:"I have a cat = Tengo un gato."},

  // Parte 2: su y sus
  {type:"fill", before:"Mi hermano tiene un gato.", after:" gato es pequeño.", noPromptAudio:true, options:["Su","Sus","Mis","Tienes"], answer:"Su", note:"Use su with one thing: su gato."},
  {type:"fill", before:"Ana tiene dos perros.", after:" perros son grandes.", noPromptAudio:true, options:["Sus","Su","Mi","Tu"], answer:"Sus", note:"Use sus with more than one: sus perros."},
  {type:"choice", english:true, q:"¿Qué significa “su gato”?", options:["his cat","my cat","your cat","his cats"], answer:"his cat", note:"Su gato can mean his, her or their cat."},
  {type:"order", en:"My sister has a cat.", answer:"Mi hermana tiene un gato", extra:["tengo","su"], note:"Mi hermana tiene = my sister has."},
  {type:"listen", audio:"sus mascotas", options:["sus mascotas","su mascota","mis mascotas","tus mascotas"], answer:"sus mascotas", note:"Sus mascotas = his, her or their pets."},
  {type:"order", en:"His dog is called Max.", answer:"Su perro se llama Max", extra:["sus","mi"], note:"Su perro = his dog."},
  {type:"chat", who:"Diego", says:"¿Tu hermana tiene un perro?", options:["Sí, su perro se llama Max.","Sí, tengo un perro.","Sí, sus perro se llama Max."], answer:"Sí, su perro se llama Max.", note:"Talk about her dog with su."},
  {type:"order_en", es:"Sus gatos son pequeños.", answer:"His cats are small", extra:["big","my"], note:"Sus gatos = his cats."},
  {type:"write", q:"Escribe en español: Her cat is small.", answer:"Su gato es pequeño", note:"Her cat = su gato."},
  {type:"write", q:"Escribe en español: My brother has two dogs.", answer:"Mi hermano tiene dos perros", note:"My brother has = mi hermano tiene."},

  // Parte 3: tenemos
  {type:"match", pairs:[["yo tengo","I have"],["tú tienes","you have"],["él tiene","he has"],["ella tiene","she has"],["nosotros tenemos","we have"]]},
  {type:"fill", before:"Mi esposa y yo", after:" un perro.", noPromptAudio:true, options:["tenemos","tengo","tiene","tienes"], answer:"tenemos", note:"Mi esposa y yo = nosotros: tenemos."},
  {type:"order", en:"We have a dog.", answer:"Nosotros tenemos un perro", extra:["tengo","gato"], note:"We have = tenemos."},
  {type:"listen", audio:"Tenemos dos gatos.", options:["Tenemos dos gatos.","Tenemos dos perros.","Tienes dos gatos.","Tenemos un gato."], answer:"Tenemos dos gatos.", note:"Tenemos dos gatos = we have two cats."},
  {type:"order", en:"We only have one cat.", answer:"Nosotros solamente tenemos un gato", accept:["Nosotros tenemos solamente un gato"], extra:["también","tienes"], note:"Solamente = only."},
  {type:"order_en", es:"También tenemos un gato.", answer:"We also have a cat", extra:["only","dog"], note:"También tenemos = we also have."},
  {type:"chat", who:"Pedro", says:"Yo tengo un gato. ¿Y tu familia?", options:["Nosotros tenemos un perro.","Nosotros tengo un perro.","Ellos es mi familia."], answer:"Nosotros tenemos un perro.", note:"With nosotros, use tenemos."},
  {type:"order", en:"My sister and I have two dogs.", answer:"Mi hermana y yo tenemos dos perros", extra:["tengo","gatos"], note:"Mi hermana y yo = we: tenemos."},
  {type:"write", q:"Escribe en español: We have two cats.", answer:"Tenemos dos gatos", accept:["Nosotros tenemos dos gatos","Nosotras tenemos dos gatos"], note:"We have two cats = Tenemos dos gatos."},
  {type:"write", q:"Escribe en español: My wife and I only have one dog.", answer:"Mi esposa y yo solamente tenemos un perro", accept:["Mi esposa y yo tenemos solamente un perro"], note:"My wife and I = mi esposa y yo; only = solamente."},

  // Parte 4: tienen
  {type:"fill", before:"Mis suegros", after:" un perro.", noPromptAudio:true, options:["tienen","tiene","tenemos","tienes"], answer:"tienen", note:"Mis suegros = ellos: tienen."},
  {type:"order", en:"They have two dogs.", answer:"Ellos tienen dos perros", extra:["tiene","gatos"], note:"They have = ellos tienen."},
  {type:"fill", before:"Mis abuelos tienen dos gatos.", after:" gatos son pequeños.", noPromptAudio:true, options:["Sus","Su","Tu","Mi"], answer:"Sus", note:"Their cats = sus gatos."},
  {type:"order", en:"My parents have a cat.", answer:"Mis padres tienen un gato", extra:["tiene","mi"], note:"Mis padres tienen = my parents have."},
  {type:"order", en:"Their dogs are big.", answer:"Sus perros son grandes", extra:["su","pequeños"], note:"Their dogs = sus perros; big = grandes."},
  {type:"chat", who:"Luis", says:"¿Tus padres tienen mascotas?", options:["Sí, tienen un perro.","Sí, tiene un perro.","Sí, tienes un perro."], answer:"Sí, tienen un perro.", note:"Mis padres = ellos: tienen."},
  {type:"order_en", es:"Mis cuñados también tienen un perro.", answer:"My brothers-in-law also have a dog", extra:["only","cat"], note:"Cuñados = brothers-in-law."},
  {type:"write", q:"Escribe en español: My grandparents have three cats.", answer:"Mis abuelos tienen tres gatos", note:"Grandparents = abuelos; they have = tienen."},
  {type:"write", q:"Escribe en español: Do your parents have pets?", answer:"¿Tus padres tienen mascotas?", note:"Your parents = tus padres; pets = mascotas."},
  {type:"dictation", audio:"Mis suegros solamente tienen un gato.", note:"Mis suegros solamente tienen un gato = My in-laws only have one cat."},

  // Parte 5: reto
  {type:"order", en:"My parents also have pets.", answer:"Mis padres también tienen mascotas", accept:["También mis padres tienen mascotas"], extra:["tenemos","su"], note:"Mis padres también tienen = my parents also have."},
  {type:"chat", who:"Diego", says:"¿Tú y tu esposa tienen mascotas?", options:["Sí, tenemos un perro y un gato.","Sí, tienen un perro y un gato.","Sí, tiene un perro y un gato."], answer:"Sí, tenemos un perro y un gato.", note:"Answer about you and your wife with tenemos."},
  {type:"order", en:"My wife and I have two cats.", answer:"Mi esposa y yo tenemos dos gatos", extra:["tienen","mis"], note:"Mi esposa y yo tenemos = my wife and I have."},
  {type:"fill", before:"Mi hermana tiene un perro y mis padres", after:" dos gatos.", noPromptAudio:true, options:["tienen","tiene","tenemos","tengo"], answer:"tienen", note:"Mis padres = ellos: tienen."},
  {type:"order_en", es:"Mi cuñada solamente tiene un gato y su gato es grande.", answer:"My sister-in-law only has one cat and her cat is big", extra:["his","small"], note:"Su gato = her cat."},
  {type:"order", en:"My brother has a dog and his dog is called Max.", answer:"Mi hermano tiene un perro y su perro se llama Max", extra:["sus","tengo"], note:"Su perro = his dog."},
  {type:"write", q:"Escribe en español: I have a dog and my sister has two cats.", answer:"Yo tengo un perro y mi hermana tiene dos gatos", accept:["Tengo un perro y mi hermana tiene dos gatos"], note:"I have = tengo; my sister has = mi hermana tiene."},
  {type:"dictation", audio:"Mis abuelos tienen un perro. Su perro se llama Max.", note:"My grandparents have a dog. Their dog is called Max."},
  {type:"write", q:"Escribe en español: My in-laws have two dogs and their dogs are big.", answer:"Mis suegros tienen dos perros y sus perros son grandes", note:"In-laws = suegros; their dogs = sus perros."},
  {type:"dictation", audio:"Mi familia es grande y tenemos tres mascotas.", note:"My family is big and we have three pets."}
];
