const SECTION_SIZE = 10;
const table = (head, rows) => `<table class="grammar"><thead><tr>${head.map(cell => `<th scope="col">${cell}</th>`).join("")}</tr></thead><tbody>${rows.map(([person, ...cells]) => `<tr><th scope="row">${person}</th>${cells.map(cell => `<td>${cell}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
const NUESTRO = table(["Nosotros","Singular","Plural"], [
  ["masculino","nuestro","nuestros"],
  ["femenino","nuestra","nuestras"]
]);
const TENER = table(["Persona","Tener"], [
  ["yo","tengo"],
  ["tú","tienes"],
  ["él, ella, usted","tiene"],
  ["nosotros, nosotras","tenemos"],
  ["ellos, ellas, ustedes","tienen"]
]);
const SECTIONS = [
  {title:"Mis amigos", emoji:"🤝", sub:"amigo, amiga, mejor amigo",
    intro:{title:"Palabras nuevas", html:"<p>Tap each word to hear it. Then start.</p>", words:[["el amigo","friend (male)","👦"],["la amiga","friend (female)","👧"],["el mejor amigo","best friend (male)","⭐"],["la mejor amiga","best friend (female)","🌟"]]}},
  {title:"Nuestra familia", emoji:"🏡", sub:"nuestro, nuestra, nuestros, nuestras",
    intro:{title:"Nuestro y nuestra", html:`<p>Nuestro means our. It changes like the word after it.</p>${NUESTRO}`, words:[["nuestro perro","our dog","🐶"],["nuestra familia","our family","👨‍👩‍👧"],["nuestros hijos","our children","🧒"],["nuestras amigas","our friends (female)","👭"]]}},
  {title:"¿Tienes…?", emoji:"❓", sub:"preguntas con tener, no tengo",
    intro:{title:"Preguntar y responder", html:`<p>Ask with ¿Tienes…? To say you do not have something, use no tengo.</p>${TENER}`, words:[["¿Tienes mascotas?","Do you have pets?","🐾"],["no tengo","I do not have","🚫"]]}},
  {title:"Mi mejor amigo", emoji:"⭐", sub:"su, sus, describir",
    intro:{title:"Describir a un amigo", html:"<p>Use su with one thing and sus with more than one: his or her.</p>", words:[["su familia","his or her family","👨‍👩‍👧"],["sus hermanos","his or her brothers","👬"]]}},
  {title:"Reto final", emoji:"🏆", sub:"repaso: familia, mascotas, amigos, posesivos"}
];

const ITEMS = [
  // Parte 1: amigos
  {type:"choice", english:true, q:"¿Qué significa “el amigo”?", options:["friend","brother","cousin","boyfriend"], answer:"friend", note:"El amigo = friend."},
  {type:"listen", audio:"la amiga", options:["la amiga","el amigo","la abuela","la hermana"], answer:"la amiga", note:"La amiga = friend (female)."},
  {type:"match", pairs:[["el amigo","friend (male)"],["la amiga","friend (female)"],["el mejor amigo","best friend (male)"],["la mejor amiga","best friend (female)"],["el primo","cousin (male)"]]},
  {type:"order", en:"I have a friend.", answer:"Yo tengo un amigo", extra:["amiga","tienes"], note:"Friend (male) = amigo."},
  {type:"fill", before:"Ana es mi mejor", after:".", noPromptAudio:true, options:["amiga","amigo","amigos","hermano"], answer:"amiga", note:"Ana is female: amiga."},
  {type:"order", en:"Ana is my best friend.", answer:"Ana es mi mejor amiga", extra:["amigo","tu"], note:"My best friend = mi mejor amiga."},
  {type:"chat", who:"Diego", says:"¿Quién es Pedro?", options:["Es mi mejor amigo.","Es mi mejor amiga.","Son mis amigos."], answer:"Es mi mejor amigo.", note:"Pedro is male: mejor amigo."},
  {type:"order_en", es:"Luis es mi amigo.", answer:"Luis is my friend", extra:["best","your"], note:"Mi amigo = my friend."},
  {type:"write", q:"Escribe en español: He is my best friend.", answer:"Él es mi mejor amigo", accept:["Es mi mejor amigo"], note:"Best friend = mejor amigo."},
  {type:"write", q:"Escribe en español: I also have a friend (female).", answer:"Yo también tengo una amiga", accept:["También tengo una amiga","Tengo una amiga también","Yo tengo una amiga también"], note:"I also have = también tengo."},

  // Parte 2: nuestro
  {type:"match", pairs:[["nuestro hijo","our son"],["nuestra hija","our daughter"],["nuestros perros","our dogs"],["nuestras amigas","our friends (female)"],["mi madre","my mother"]]},
  {type:"fill", before:"Mi esposa y yo tenemos un perro.", after:" perro se llama Max.", noPromptAudio:true, options:["Nuestro","Nuestra","Nuestros","Nuestras"], answer:"Nuestro", note:"Perro is one masculine thing: nuestro."},
  {type:"order", en:"Our family is big.", answer:"Nuestra familia es grande", extra:["nuestro","pequeña"], note:"Our family = nuestra familia."},
  {type:"choice", english:true, q:"¿Qué significa “nuestros gatos”?", options:["our cats","our cat","their cats","your cats"], answer:"our cats", note:"Nuestros gatos = our cats."},
  {type:"order", en:"Our dog is small.", answer:"Nuestro perro es pequeño", extra:["nuestra","grande"], note:"Our dog = nuestro perro."},
  {type:"fill", before:"Ana es", after:" amiga.", noPromptAudio:true, options:["nuestra","nuestro","nuestros","nuestras"], answer:"nuestra", note:"Amiga is one feminine person: nuestra."},
  {type:"order", en:"Our friends have two cats.", answer:"Nuestros amigos tienen dos gatos", extra:["nuestras","tenemos"], note:"Nuestros amigos tienen = our friends have."},
  {type:"order_en", es:"Nuestra hija tiene una amiga.", answer:"Our daughter has a friend", extra:["son","my"], note:"Nuestra hija = our daughter."},
  {type:"write", q:"Escribe en español: Our cats are small.", answer:"Nuestros gatos son pequeños", note:"Our cats = nuestros gatos."},
  {type:"dictation", audio:"Nuestras amigas también tienen mascotas.", note:"Our friends also have pets."},

  // Parte 3: preguntas con tener y no tengo
  {type:"chat", who:"Diego", says:"¿Tienes hermanos?", options:["No, no tengo hermanos.","No, no tienes hermanos.","No, no tiene hermanos."], answer:"No, no tengo hermanos.", note:"Answer ¿Tienes…? with tengo."},
  {type:"order", en:"I do not have a dog.", answer:"Yo no tengo un perro", extra:["tienes","gato"], note:"I do not have = no tengo."},
  {type:"write", q:"Escribe en español: Do you have pets?", answer:"¿Tienes mascotas?", accept:["¿Tú tienes mascotas?"], note:"Do you have = ¿tienes?"},
  {type:"fill", before:"No, yo no", after:" mascotas.", noPromptAudio:true, options:["tengo","tienes","tiene","tienen"], answer:"tengo", note:"With yo, use tengo."},
  {type:"order", en:"I do not have a boyfriend.", answer:"Yo no tengo novio", extra:["novia","tiene"], note:"Boyfriend = novio."},
  {type:"order_en", es:"No tengo primos.", answer:"I do not have cousins", extra:["he","friends"], note:"No tengo = I do not have."},
  {type:"chat", who:"Pedro", says:"¿Tienes un mejor amigo?", options:["Sí, tengo un mejor amigo.","Sí, tienes un mejor amigo.","Sí, es mi hermana."], answer:"Sí, tengo un mejor amigo.", note:"Answer about yourself with tengo."},
  {type:"write", q:"Escribe en español: Do you have a best friend?", answer:"¿Tienes un mejor amigo?", accept:["¿Tienes una mejor amiga?","¿Tú tienes un mejor amigo?","¿Tú tienes una mejor amiga?"], note:"A best friend = un mejor amigo."},
  {type:"write", q:"Escribe en español: No, I do not have brothers.", answer:"No, no tengo hermanos", accept:["No, yo no tengo hermanos"], note:"No, no tengo = No, I do not have."},
  {type:"dictation", audio:"¿Tienes una mascota?", note:"Do you have a pet?"},

  // Parte 4: describir al mejor amigo con su y sus
  {type:"fill", before:"Mi mejor amigo tiene una hermana.", after:" hermana se llama Ana.", noPromptAudio:true, options:["Su","Sus","Mis","Nuestros"], answer:"Su", note:"His sister = su hermana."},
  {type:"order", en:"My best friend has a big family.", answer:"Mi mejor amigo tiene una familia grande", extra:["su","pequeña"], note:"A big family = una familia grande."},
  {type:"order", en:"His family is small.", answer:"Su familia es pequeña", extra:["sus","grande"], note:"His family = su familia."},
  {type:"order", en:"Her brothers are my friends.", answer:"Sus hermanos son mis amigos", extra:["su","tus"], note:"Her brothers = sus hermanos."},
  {type:"chat", who:"Luis", says:"¿Tu mejor amiga tiene mascotas?", options:["Sí, sus gatos son pequeños.","Sí, su gatos son pequeños.","Sí, mis hermanos son pequeños."], answer:"Sí, sus gatos son pequeños.", note:"More than one cat: sus gatos."},
  {type:"order_en", es:"Él es mi mejor amigo y su perro es grande.", answer:"He is my best friend and his dog is big", extra:["her","small"], note:"Su perro = his dog."},
  {type:"write", q:"Escribe en español: My best friend (female) has two sisters.", answer:"Mi mejor amiga tiene dos hermanas", note:"Best friend (female) = mejor amiga."},
  {type:"write", q:"Escribe en español: Her mother is my friend (female).", answer:"Su madre es mi amiga", note:"Her mother = su madre."},
  {type:"write", q:"Escribe en español: His cats are small.", answer:"Sus gatos son pequeños", note:"His cats = sus gatos."},
  {type:"dictation", audio:"Mi mejor amigo tiene un perro y sus padres tienen un gato.", note:"My best friend has a dog and his parents have a cat."},

  // Parte 5: reto final
  {type:"chat", who:"Diego", says:"¿Tú y tu familia tienen mascotas?", options:["Sí, nuestro perro se llama Max.","Sí, nuestra perro se llama Max.","No, no tienes mascotas."], answer:"Sí, nuestro perro se llama Max.", note:"Perro is masculine: nuestro perro."},
  {type:"order", en:"My family only has one pet.", answer:"Mi familia solamente tiene una mascota", accept:["Mi familia tiene solamente una mascota"], extra:["tengo","también"], note:"Only = solamente."},
  {type:"order", en:"My friends also have dogs.", answer:"Mis amigos también tienen perros", accept:["También mis amigos tienen perros"], extra:["tus","tiene"], note:"Also = también."},
  {type:"order", en:"Our daughter only has one friend (female).", answer:"Nuestra hija solamente tiene una amiga", accept:["Nuestra hija tiene solamente una amiga"], extra:["nuestro","su"], note:"Our daughter = nuestra hija."},
  {type:"order_en", es:"Nuestros amigos también tienen dos hijos.", answer:"Our friends also have two children", extra:["my","only"], note:"Dos hijos = two children."},
  {type:"write", q:"Escribe en español: I do not have pets. My best friend only has one dog.", answer:"No tengo mascotas. Mi mejor amigo solamente tiene un perro", accept:["Yo no tengo mascotas. Mi mejor amigo solamente tiene un perro","No tengo mascotas. Mi mejor amigo tiene solamente un perro","No tengo mascotas. Mi mejor amiga solamente tiene un perro","No tengo mascotas. Mi mejor amiga tiene solamente un perro"], note:"I do not have = no tengo; only = solamente."},
  {type:"write", q:"Escribe en español: Our family is big and we also have two cats.", answer:"Nuestra familia es grande y también tenemos dos gatos", accept:["Nuestra familia es grande y tenemos también dos gatos","Nuestra familia es grande y nosotros también tenemos dos gatos"], note:"We also have = también tenemos."},
  {type:"write", q:"Escribe en español: Do your parents have a dog?", answer:"¿Tus padres tienen un perro?", note:"Your parents = tus padres."},
  {type:"dictation", audio:"Mi mejor amiga tiene dos hermanos y sus hermanos también son mis amigos.", note:"My best friend has two brothers and her brothers are also my friends."},
  {type:"dictation", audio:"Mis abuelos solamente tienen un gato y su gato es grande.", note:"My grandparents only have one cat and their cat is big."}
];
