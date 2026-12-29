const SECTION_SIZE = 10;
const SECTIONS = [
  {
    "title": "Frases cortas",
    "emoji": "✏️",
    "sub": "Escribe, arma y escucha"
  },
  {
    "title": "Mi familia",
    "emoji": "👪",
    "sub": "Escribe, arma y escucha"
  },
  {
    "title": "Personas y mascotas",
    "emoji": "🐾",
    "sub": "Escribe, arma y escucha"
  },
  {
    "title": "Más detalles",
    "emoji": "📝",
    "sub": "Escribe, arma y escucha"
  },
  {
    "title": "Reto final",
    "emoji": "🏆",
    "sub": "Escribe, arma y escucha"
  }
];
const ITEMS = [
  {"type":"order","sourceActivity":1,"sourceItem":45,"recording":"ElevenLabs_2026-12-23T02_05_58_FF_ivc_s50_sim75_v4.mp3","en":"Do you have siblings?","answer":"¿Tú tienes hermanos?","extra":["Yo","Tengo","hermana"],"note":"Tú tienes = you have. Ask: ¿Tú tienes hermanos?"},
  {"type":"write","sourceActivity":3,"sourceItem":38,"recording":"Tienes_un_hermano.mp3","q":"Escribe en español: Do you have a brother?","answer":"¿Tienes un hermano?","accept":["¿Tú tienes un hermano?"],"note":"Do you have...? = ¿Tienes...?"},
  {"type":"dictation","sourceActivity":1,"sourceItem":46,"recording":"ElevenLabs_2026-12-23T02_06_13_FF_ivc_s50_sim75_v4.mp3","audio":"Yo tengo un perro","note":"Yo tengo = I have. A dog = un perro."},
  {"type":"order","sourceActivity":1,"sourceItem":47,"recording":"ElevenLabs_2026-12-23T02_06_26_FF_ivc_s50_sim75_v4.mp3","en":"She has a brother.","answer":"Ella tiene un hermano","extra":["él","hermana"],"note":"She = Ella. Has = tiene."},
  {"type":"write","sourceActivity":1,"sourceItem":48,"recording":"ElevenLabs_2026-12-23T02_06_38_FF_ivc_s50_sim75_v4.mp3","q":"Escribe en español: He has a sister.","answer":"Él tiene una hermana","note":"He = Él. Has = tiene."},
  {"type":"dictation","sourceActivity":2,"sourceItem":11,"recording":"l_es_mi_t_o.mp3","audio":"Él es mi tío"},
  {"type":"order","sourceActivity":2,"sourceItem":13,"recording":"Ella_es_mi_madre.mp3","en":"She is my mother.","answer":"Ella es mi madre","extra":["hermana","tiene"]},
  {"type":"write","sourceActivity":2,"sourceItem":16,"recording":"Ella_es_mi_hermana.mp3","q":"Escribe en español: She is my sister.","answer":"Ella es mi hermana","accept":["Es mi hermana"],"note":"She is = ella es. My sister = mi hermana."},
  {"type":"dictation","sourceActivity":2,"sourceItem":23,"recording":"Yo_tengo_dos_primos.mp3","audio":"Yo tengo dos primos"},
  {"type":"order","sourceActivity":2,"sourceItem":25,"recording":"Yo_tengo_un_t_o.mp3","en":"I have an uncle.","answer":"Yo tengo un tío","accept":["Tengo un tío"],"note":"I have = (yo) tengo. An uncle = un tío."},
  {"type":"write","sourceActivity":3,"sourceItem":9,"recording":"Ella_es_mi_novia.mp3","q":"Escribe en español: She is my girlfriend.","answer":"Ella es mi novia","accept":["Es mi novia"],"note":"She is my girlfriend = Ella es mi novia."},
  {"type":"dictation","sourceActivity":3,"sourceItem":18,"recording":"Ella_es_mi_cuñada.mp3","audio":"Ella es mi cuñada","note":"She is my sister-in-law = Ella es mi cuñada."},
  {"type":"order","sourceActivity":3,"sourceItem":27,"recording":"l_es_mi_suegro.mp3","en":"He is my father-in-law.","answer":"Él es mi suegro","accept":["Es mi suegro"],"note":"He is my father-in-law = Él es mi suegro."},
  {"type":"write","sourceActivity":4,"sourceItem":19,"recording":"Su_gato_es_peque_o.mp3","q":"Escribe en español: Her cat is small.","answer":"Su gato es pequeño","note":"Her cat = su gato."},
  {"type":"dictation","sourceActivity":4,"sourceItem":23,"recording":"Nosotros_tenemos_un_perro.mp3","audio":"Nosotros tenemos un perro","note":"We have = tenemos."},
  {"type":"order","sourceActivity":5,"sourceItem":4,"recording":"Yo tengo un amigo.mp3","en":"I have a friend.","answer":"Yo tengo un amigo","extra":["amiga","tienes"],"note":"Friend (male) = amigo."},
  {"type":"write","sourceActivity":5,"sourceItem":13,"recording":"Nuestra familia es grande.mp3","q":"Escribe en español: Our family is big.","answer":"Nuestra familia es grande","note":"Our family = nuestra familia."},
  {"type":"dictation","sourceActivity":5,"sourceItem":15,"recording":"nuestro perro es pequeño.mp3","audio":"Nuestro perro es pequeño","note":"Our dog = nuestro perro."},
  {"type":"order","sourceActivity":1,"sourceItem":42,"recording":"ElevenLabs_2026-12-23T02_05_19_FF_ivc_s50_sim75_v4.mp3","en":"My mother has a sister.","answer":"Mi madre tiene una hermana","extra":["tengo","hermano"],"note":"Tiene = has: Mi madre tiene una hermana."},
  {"type":"write","sourceActivity":1,"sourceItem":43,"recording":"ElevenLabs_2026-12-23T02_05_33_FF_ivc_s50_sim75_v4.mp3","q":"Escribe en español: My aunt has a dog.","answer":"Mi tía tiene un perro","note":"My aunt = Mi tía. A dog = un perro."},
  {"type":"dictation","sourceActivity":1,"sourceItem":44,"recording":"ElevenLabs_2026-12-23T02_05_45_FF_ivc_s50_sim75_v4.mp3","audio":"Mi padre no tiene hermanos","note":"No tiene = does not have. Hermanos can mean siblings."},
  {"type":"order","sourceActivity":1,"sourceItem":49,"recording":"ElevenLabs_2026-12-23T02_07_01_FF_ivc_s50_sim75_v4.mp3","en":"My brother has a dog.","answer":"Mi hermano tiene un perro","extra":["mi hermana","gato"],"note":"My brother = Mi hermano. He has = tiene."},
  {"type":"write","sourceActivity":1,"sourceItem":50,"recording":"ElevenLabs_2026-12-23T02_07_13_FF_ivc_s50_sim75_v4.mp3","q":"Escribe en español: My aunt does not have siblings.","answer":"Mi tía no tiene hermanos","note":"My aunt = Mi tía. No tiene = does not have."},
  {"type":"dictation","sourceActivity":2,"sourceItem":27,"recording":"Mi_t_a_tiene_un_hijo.mp3","audio":"Mi tía tiene un hijo"},
  {"type":"order","sourceActivity":2,"sourceItem":33,"recording":"Yo_solamente_tengo_una_t_a.mp3","en":"I only have one aunt.","answer":"Yo solamente tengo una tía","extra":["también","dos"]},
  {"type":"write","sourceActivity":2,"sourceItem":37,"recording":"Yo_tambi_n_tengo_una_hermana.mp3","q":"Escribe en español: I also have a sister.","answer":"Yo también tengo una hermana","accept":["También tengo una hermana"],"note":"También goes before the verb: yo también tengo."},
  {"type":"dictation","sourceActivity":3,"sourceItem":3,"recording":"Yo_solamente_tengo_una_hermana.mp3","audio":"Yo solamente tengo una hermana"},
  {"type":"order","sourceActivity":3,"sourceItem":17,"recording":"Yo_tambi_n_tengo_un_cuñado.mp3","en":"I also have a brother-in-law.","answer":"Yo también tengo un cuñado","extra":["solamente","cuñada"],"note":"También = also; cuñado = brother-in-law."},
  {"type":"dictation","sourceActivity":3,"sourceItem":30,"recording":"Mi_suegro_tiene_un_hijo.mp3","audio":"Mi suegro tiene un hijo.","note":"Mi suegro tiene un hijo = My father-in-law has a son."},
  {"type":"dictation","sourceActivity":3,"sourceItem":37,"recording":"tus_suegros_son_mis_abuelos.mp3","audio":"Tus suegros son mis abuelos","note":"Tus and mis go with plural nouns."},
  {"type":"order","sourceActivity":3,"sourceItem":43,"recording":"Yo_solamente_tengo_una_cuñada.mp3","en":"I only have one sister-in-law.","answer":"Yo solamente tengo una cuñada","extra":["también","cuñado"],"note":"Solamente = only."},
  {"type":"write","sourceActivity":4,"sourceItem":8,"recording":"Yo_tambi_n_tengo_un_gato.mp3","q":"Escribe en español: I also have a cat.","answer":"Yo también tengo un gato","note":"También = also."},
  {"type":"dictation","sourceActivity":4,"sourceItem":14,"recording":"Mi_hermana_tiene_un_gato.mp3","audio":"Mi hermana tiene un gato","note":"Mi hermana tiene = my sister has."},
  {"type":"order","sourceActivity":4,"sourceItem":16,"recording":"Su_perro_se_llama_Max.mp3","en":"His dog is called Max.","answer":"Su perro se llama Max","extra":["sus","mi"],"note":"Su perro = his dog."},
  {"type":"write","sourceActivity":4,"sourceItem":20,"recording":"Mi_hermano_tiene_dos_perros.mp3","q":"Escribe en español: My brother has two dogs.","answer":"Mi hermano tiene dos perros","note":"My brother has = mi hermano tiene."},
  {"type":"dictation","sourceActivity":5,"sourceItem":6,"recording":"Ana es mi mejor amiga.mp3","audio":"Ana es mi mejor amiga","note":"My best friend = mi mejor amiga."},
  {"type":"order","sourceActivity":5,"sourceItem":9,"recording":"Él es mi mejor amigo.mp3","en":"He is my best friend.","answer":"Él es mi mejor amigo","accept":["Es mi mejor amigo"],"note":"Best friend = mejor amigo."},
  {"type":"write","sourceActivity":5,"sourceItem":17,"recording":"Nuestros amigos tienen dos gatos.mp3","q":"Escribe en español: Our friends have two cats.","answer":"Nuestros amigos tienen dos gatos","note":"Nuestros amigos tienen = our friends have."},
  {"type":"dictation","sourceActivity":5,"sourceItem":20,"recording":"Nuestras amigas también tienen mascotas.mp3","audio":"Nuestras amigas también tienen mascotas.","note":"Our friends also have pets."},
  {"type":"order","sourceActivity":2,"sourceItem":18,"recording":"Ana_es_la_esposa_de_Luis.mp3","en":"Ana is the wife of Luis.","answer":"Ana es la esposa de Luis","extra":["esposo","hija"]},
  {"type":"write","sourceActivity":2,"sourceItem":43,"recording":"Rosa_es_la_madre_de_Ana.mp3","q":"Escribe en español: Rosa is the mother of Ana.","answer":"Rosa es la madre de Ana"},
  {"type":"dictation","sourceActivity":3,"sourceItem":29,"recording":"Mi_cu_ado_tambi_n_tiene_una_hija.mp3","audio":"Mi cuñado también tiene una hija","note":"Mi cuñado tiene = my brother-in-law has."},
  {"type":"order","sourceActivity":1,"sourceItem":41,"recording":"ElevenLabs_2026-12-23T02_05_01_FF_ivc_s50_sim75_v4.mp3","en":"I have 2 sisters and one brother.","answer":"Yo tengo dos hermanas y un hermano","extra":["Tú","Tenemos","tres","primos"],"note":"Yo tengo = I have. Use dos hermanas y un hermano."},
  {"type":"write","sourceActivity":4,"sourceItem":28,"recording":"Mi_hermana_y_yo_tenemos_dos_perros.mp3","q":"Escribe en español: My sister and I have two dogs.","answer":"Mi hermana y yo tenemos dos perros","note":"Mi hermana y yo = we: tenemos."},
  {"type":"dictation","sourceActivity":5,"sourceItem":32,"recording":"Mi mejor amigo tiene una familia grande.mp3","audio":"Mi mejor amigo tiene una familia grande","note":"A big family = una familia grande."},
  {"type":"order","sourceActivity":4,"sourceItem":30,"recording":"Mi_esposa_y_yo_solamente_tenemos_un_perro.mp3","en":"My wife and I only have one dog.","answer":"Mi esposa y yo solamente tenemos un perro","accept":["Mi esposa y yo tenemos solamente un perro"],"note":"My wife and I = mi esposa y yo; only = solamente."},
  {"type":"write","sourceActivity":4,"sourceItem":49,"recording":"Mis_suegros_tienen_dos_perros_y_sus_perros_son_grandes.mp3","q":"Escribe en español: My in-laws have two dogs and their dogs are big.","answer":"Mis suegros tienen dos perros y sus perros son grandes","note":"In-laws = suegros; their dogs = sus perros."},
  {"type":"dictation","sourceActivity":4,"sourceItem":46,"recording":"Mi_hermano_tiene_un_perro_y_su_perro_se_llama_Max.mp3","audio":"Mi hermano tiene un perro y su perro se llama Max","note":"Su perro = his dog."},
  {"type":"dictation","sourceActivity":5,"sourceItem":40,"recording":"Mi mejor amigo tiene un perro y sus padres tienen un gato.mp3","audio":"Mi mejor amigo tiene un perro y sus padres tienen un gato.","note":"My best friend has a dog and his parents have a cat."},
  {"type":"dictation","sourceActivity":5,"sourceItem":49,"recording":"familia5-p5-mejor-amiga-hermanos.mp3","audio":"Mi mejor amiga tiene dos hermanos y sus hermanos también son mis amigos.","note":"My best friend has two brothers and her brothers are also my friends."}
];
