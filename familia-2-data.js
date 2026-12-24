const SECTION_SIZE = 10;
const SECTIONS = [
  { title:"Reconoce a la familia", emoji:"📚", sub:"palabras y sonidos",
    intro:{ title:"Escucha las palabras", html:"<p>Tap each word to hear it before you start.</p>", words:[
      ["el esposo","husband","👨"],["la esposa","wife","👩"],
      ["el hijo","son","👦"],["la hija","daughter","👧"],
      ["el nieto","grandson","👦"],["la nieta","granddaughter","👧"],
      ["el bisabuelo","great-grandfather","👴"],["la bisabuela","great-grandmother","👵"],
      ["los padres","parents","👨‍👩‍👧"],["los abuelos","grandparents","👵"]
    ] } },
  { title:"Forma relaciones familiares", emoji:"🧩", sub:"completa y ordena frases" },
  { title:"Escribe y escucha", emoji:"✏️", sub:"palabras, frases y dictados" },
  { title:"Explora el árbol familiar", emoji:"🌳", sub:"descubre las relaciones" },
  { title:"¿Quién es quién?", emoji:"🔎", sub:"escucha, lee y relaciona" }
];

const ITEMS = [
  {type:"choice", q:"¿Qué significa “la hija”?", english:true, options:["daughter","mother","sister"], answer:"daughter", note:"La hija means daughter."},
  {type:"choice", q:"¿Qué significa “el nieto”?", english:true, options:["grandfather","grandson","son"], answer:"grandson", note:"El nieto means grandson."},
  {type:"choice", q:"¿Qué significa “la esposa”?", english:true, options:["wife","aunt","grandmother"], answer:"wife", note:"La esposa means wife."},
  {type:"choice", q:"¿Cómo se dice “husband” en español?", options:["el hijo","el esposo","el hermano"], answer:"el esposo", note:"Husband means el esposo."},
  {type:"choice", q:"¿Cómo se dice “granddaughter” en español?", options:["la nieta","la abuela","la prima"], answer:"la nieta", note:"Granddaughter means la nieta."},
  {type:"listen", audio:"el hijo", options:["son","father","grandson"], answer:"son", note:"El hijo means son."},
  {type:"listen", audio:"la bisabuela", options:["grandmother","great-grandmother","aunt"], answer:"great-grandmother", note:"La bisabuela means great-grandmother."},
  {type:"listen", audio:"los padres", options:["parents","grandparents","children"], answer:"parents", note:"Los padres means parents."},
  {type:"listen", audio:"los abuelos", options:["siblings","grandparents","cousins"], answer:"grandparents", note:"Los abuelos means grandparents."},
  {type:"match", pairs:[["madre","mother"],["padre","father"],["hermano","brother"],["hermana","sister"],["prima","cousin (female)"]]},

  {type:"fill", before:"La madre de mi madre es mi", after:".", options:["abuela","hermana","hija"], answer:"abuela", note:"The mother of your mother is your grandmother."},
  {type:"fill", before:"El padre de mi padre es mi", after:".", options:["primo","abuelo","hijo"], answer:"abuelo", note:"The father of your father is your grandfather."},
  {type:"fill", before:"La hermana de mi madre es mi", after:".", options:["nieta","tía","madre"], answer:"tía", note:"The sister of your mother is your aunt."},
  {type:"fill", before:"El hermano de mi padre es mi", after:".", options:["tío","abuelo","esposo"], answer:"tío", note:"The brother of your father is your uncle."},
  {type:"fill", before:"La otra hija de mi madre es mi", after:".", hint:{word:"otra", translation:"other"}, options:["hermana","abuela","tía"], answer:"hermana", note:"The other daughter of your mother is your sister."},
  {type:"fill", before:"El hijo de mi tío es mi", after:".", options:["primo","padre","abuelo"], answer:"primo", note:"The son of your uncle is your cousin."},
  {type:"order", en:"Rosa is my grandmother.", answer:"Rosa es mi abuela", extra:["primo","madre"], note:"Rosa es mi abuela means Rosa is my grandmother."},
  {type:"order", en:"My mother is called Ana.", answer:"Mi madre se llama Ana", extra:["nieto","padre"], note:"Se llama means is called."},
  {type:"choice", q:"Traduce: “the wife of Pedro”.", options:["la esposa de Pedro","la hija de Pedro","la madre de Pedro"], answer:"la esposa de Pedro", note:"Esposa means wife."},
  {type:"match", pairs:[["esposo","husband"],["esposa","wife"],["hijo","son"],["hija","daughter"],["nieta","granddaughter"]]},

  {type:"write", q:"Escribe en español: grandmother", answer:"abuela", accept:["la abuela"], note:"Grandmother means abuela."},
  {type:"write", q:"Escribe en español: grandson", answer:"nieto", accept:["el nieto"], note:"Grandson means nieto."},
  {type:"write", q:"Completa: La madre de mi padre es mi ___.", answer:"abuela", note:"The mother of your father is your grandmother."},
  {type:"write", q:"Completa: El hermano de mi madre es mi ___.", answer:"tío", note:"The brother of your mother is your uncle."},
  {type:"write", q:"Completa: La hija de mi tía es mi ___.", answer:"prima", note:"The daughter of your aunt is your cousin."},
  {type:"write", q:"Escribe la frase en español: Ana is my mother.", answer:"Ana es mi madre.", accept:["Ana es mi mamá."], note:"Ana es mi madre means Ana is my mother."},
  {type:"write", q:"Escribe la frase en español: My grandmother is called Rosa.", answer:"Mi abuela se llama Rosa.", note:"Se llama means is called."},
  {type:"dictation", audio:"Mi hermana se llama Sofía.", note:"Mi hermana means my sister; se llama means is called."},
  {type:"dictation", audio:"Pedro es mi abuelo.", note:"Abuelo means grandfather."},
  {type:"dictation", audio:"La hija de Rosa es Ana.", note:"Hija means daughter."},

  {type:"choice", q:"¿Quién es la madre de Ana?", options:["Rosa","Elena","Carmen"], answer:"Rosa", note:"Rosa is the mother of Ana."},
  {type:"choice", q:"¿Quién es el padre de Sofía?", options:["Pedro","Luis","Diego"], answer:"Luis", note:"Luis is the father of Sofía."},
  {type:"choice", q:"¿Quién es la hermana de Ana?", options:["Carmen","Sofía","Elena"], answer:"Carmen", note:"Carmen and Ana are sisters."},
  {type:"choice", q:"¿Quién es el esposo de Rosa?", options:["Luis","Pedro","Diego"], answer:"Pedro", note:"Pedro is the husband of Rosa."},
  {type:"choice", q:"¿Quién es la abuela de Diego?", options:["Ana","Rosa","Sofía"], answer:"Rosa", note:"Rosa is the mother of Carmen, who is the mother of Diego."},
  {type:"choice", q:"¿Quién es la bisabuela de Sofía?", options:["Elena","Carmen","Ana"], answer:"Elena", note:"Elena is the mother of Rosa, the grandmother of Sofía."},
  {type:"fill", before:"Diego es el", after:" de Rosa.", options:["nieto","abuelo","esposo"], answer:"nieto", note:"Diego is the grandson of Rosa."},
  {type:"fill", before:"Sofía es la", after:" de Luis.", options:["hija","madre","esposa"], answer:"hija", note:"Sofía is the daughter of Luis."},
  {type:"fill", before:"Carmen es la", after:" de Sofía.", options:["tía","abuela","hermana"], answer:"tía", note:"Carmen is the sister of Ana, the mother of Sofía."},
  {type:"match", prompt:"Desde la perspectiva de Sofía, relaciona cada persona con su parentesco.", pairs:[["Ana","madre"],["Luis","padre"],["Rosa","abuela"],["Carmen","tía"],["Diego","primo"]], spanishRight:true},

  {type:"listen", audio:"Rosa es la madre de Ana. Ana es la madre de Sofía.", q:"¿Quién es Rosa para Sofía?", options:["abuela","hermana","hija"], answer:"abuela", spanishOptions:true, note:"Rosa is the mother of Ana, who is the mother of Sofía."},
  {type:"listen", audio:"Carmen es la madre de Diego. Rosa es la madre de Carmen.", q:"¿Quién es Rosa para Diego?", options:["tía","abuela","hermana"], answer:"abuela", spanishOptions:true, note:"Rosa is the mother of Carmen, who is the mother of Diego."},
  {type:"read", text:"Pedro es el esposo de Rosa. Pedro y Rosa son los padres de Ana.", q:"¿Quién es Pedro para Ana?", options:["padre","primo","hijo"], answer:"padre", note:"Pedro and Rosa are the parents of Ana."},
  {type:"read", text:"Ana y Carmen son hermanas. Ana es la madre de Sofía.", q:"¿Quién es Carmen para Sofía?", options:["tía","hija","abuela"], answer:"tía", note:"The sister of the mother of Sofía is her aunt."},
  {type:"write", q:"Completa: Elena es la madre de Rosa. Rosa es la abuela de Sofía. Elena es la ___ de Sofía.", answer:"bisabuela", note:"Elena is the great-grandmother of Sofía."},
  {type:"write", q:"Según el árbol, completa: Diego es el ___ de Sofía.", answer:"primo", note:"Diego and Sofía are cousins."},
  {type:"order", en:"Rosa is the mother of Ana.", answer:"Rosa es la madre de Ana", extra:["hijo","primo"], note:"La madre de Ana means the mother of Ana."},
  {type:"write", q:"Escribe la frase en español: Diego is the son of Carmen.", answer:"Diego es el hijo de Carmen.", note:"El hijo de Carmen means the son of Carmen."},
  {type:"dictation", audio:"Sofía es la nieta de Pedro.", note:"Nieta means granddaughter."},
  {type:"read", text:"Elena es la madre de Rosa. Rosa es la madre de Carmen. Carmen es la madre de Diego.", q:"¿Quién es Elena para Diego?", options:["bisabuela","tía","hermana"], answer:"bisabuela", note:"Elena is the great-grandmother of Diego."}
];
