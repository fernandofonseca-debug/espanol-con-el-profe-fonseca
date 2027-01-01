"use strict";

// Cada pareja es una frase en español y su traducción al inglés.
// Los borradores no se publican hasta disponer de las grabaciones.
const ADJETIVOS_BORRADOR = [
  {
    title: "Descripciones sencillas",
    parts: [
      {title:"Grande, pequeño, alto y bajo", vocabulary:"grande = big; pequeño/a = small; alto/a = tall; bajo/a = short", sentences:[
        ["Nuestra familia es grande","Our family is big"],
        ["Mi perro es pequeño","My dog is small"],
        ["Mi hermano es alto","My brother is tall"],
        ["Mi hermana es baja","My sister is short"],
        ["Mis amigos son altos","My friends are tall"]
      ]},
      {title:"Bonito, guapo y feo", vocabulary:"bonito/a = pretty; guapo/a = handsome; feo/a = ugly", sentences:[
        ["Mi amiga es bonita","My friend is pretty"],
        ["Mi primo es guapo","My cousin is handsome"],
        ["Su perro es bonito","His dog is pretty"],
        ["Su gato es feo","Her cat is ugly"],
        ["Mis primas son bonitas","My cousins are pretty"]
      ]},
      {title:"Delgado y gordo", vocabulary:"delgado/a = thin; gordo/a = fat", sentences:[
        ["Mi tío es delgado","My uncle is thin"],
        ["Mi tía es delgada","My aunt is thin"],
        ["El gato es gordo","The cat is fat"],
        ["La gata es gorda","The female cat is fat"],
        ["Mis perros son delgados","My dogs are thin"]
      ]},
      {title:"Muy y un poco", vocabulary:"muy = very; un poco = a little", sentences:[
        ["Mi abuelo es muy alto","My grandfather is very tall"],
        ["Mi abuela es un poco baja","My grandmother is a little short"],
        ["Nuestro gato es muy pequeño","Our cat is very small"],
        ["Su perro es un poco gordo","Her dog is a little fat"],
        ["Mis hermanas son muy altas","My sisters are very tall"]
      ]},
      {title:"Mi familia", vocabulary:"y = and", sentences:[
        ["Mi hermano es alto y delgado","My brother is tall and thin"],
        ["Mi hermana es baja y guapa","My sister is short and pretty"],
        ["Nuestros perros son grandes y bonitos","Our dogs are big and pretty"],
        ["Mi gato es pequeño y gordo","My cat is small and fat"],
        ["Mis amigas son altas y delgadas","My friends are tall and thin"]
      ]}
    ]
  },
  {
    title:"El pelo, la cara y los colores",
    parts:[
      {title:"El pelo", vocabulary:"el pelo = hair; rubio/a = blond; moreno/a = brunette; pelirrojo/a = red-haired; blanco/a = white; negro/a = black", sentences:[
        ["Mi hermano es rubio","My brother is blond"],
        ["Mi hermana es morena","My sister is brunette"],
        ["Mi amiga es pelirroja","My friend is red-haired"],
        ["Mi abuelo tiene el pelo blanco","My grandfather has white hair"],
        ["Mi madre tiene el pelo negro","My mother has black hair"]
      ]},
      {title:"Los ojos", vocabulary:"los ojos = eyes; azul = blue; verde = green; gris = gray", sentences:[
        ["Mi padre tiene los ojos azules","My father has blue eyes"],
        ["Mi madre tiene los ojos verdes","My mother has green eyes"],
        ["Mi gato tiene los ojos grises","My cat has gray eyes"],
        ["Mi hermana tiene los ojos azules","My sister has blue eyes"],
        ["Nuestro perro tiene los ojos verdes","Our dog has green eyes"]
      ]},
      {title:"La cara", vocabulary:"la nariz = nose; la boca = mouth; las orejas = ears", sentences:[
        ["Mi perro tiene la nariz pequeña","My dog has a small nose"],
        ["Mi gato tiene las orejas grandes","My cat has big ears"],
        ["Su perro tiene la boca grande","Her dog has a big mouth"],
        ["Nuestra gata tiene las orejas pequeñas","Our female cat has small ears"],
        ["Mi mascota tiene la nariz negra","My pet has a black nose"]
      ]},
      {title:"Más detalles", vocabulary:"la barba = beard; el bigote = mustache; los lentes = glasses; rojo/a = red; café/marrón = brown", sentences:[
        ["Mi abuelo tiene barba","My grandfather has a beard"],
        ["Mi padre tiene bigote","My father has a mustache"],
        ["Mi hermana tiene lentes","My sister has glasses"],
        ["Mi perro tiene el pelo marrón","My dog has brown hair"],
        ["Su gato tiene la nariz roja","His cat has a red nose"]
      ]},
      {title:"Más colores", vocabulary:"amarillo/a = yellow; morado/a = purple; rosa = pink", sentences:[
        ["Mi gato es blanco y negro","My cat is white and black"],
        ["Mi perro tiene los ojos cafés","My dog has brown eyes"],
        ["Su mascota es amarilla","Her pet is yellow"],
        ["Mi amiga tiene lentes morados","My friend has purple glasses"],
        ["Mi hermana tiene lentes rosa","My sister has pink glasses"]
      ]}
    ]
  },
  {
    title:"¿Cómo es?",
    parts:[
      {title:"Simpático y antipático", vocabulary:"¿Cómo es? = What is ... like?; simpático/a = nice; antipático/a = unpleasant", sentences:[
        ["Mi amigo es simpático","My friend is nice"],
        ["¿Cómo es tu amiga? Es simpática","What is your friend like? She is nice"],
        ["Mi hermana es muy simpática","My sister is very nice"],
        ["Mi primo es un poco antipático","My cousin is a little unpleasant"],
        ["Mis amigas son antipáticas","My friends are unpleasant"]
      ]},
      {title:"Bueno y malo", vocabulary:"bueno/a = good; malo/a = bad", sentences:[
        ["Mi amigo es bueno","My friend is good"],
        ["Mi amiga es buena","My friend is good (female)"],
        ["El perro es bueno","The dog is good"],
        ["El perro es malo","The dog is bad"],
        ["Mis amigas son buenas","My friends are good (female)"]
      ]},
      {title:"Extrovertido e introvertido", vocabulary:"extrovertido/a = extroverted; introvertido/a = introverted", sentences:[
        ["Mi hermano es extrovertido","My brother is extroverted"],
        ["Mi hermana es introvertida","My sister is introverted"],
        ["Mi mejor amigo es un poco introvertido","My best friend is a little introverted"],
        ["Mis primas son extrovertidas","My cousins are extroverted"],
        ["Mi amiga es simpática e introvertida","My friend is nice and introverted"]
      ]},
      {title:"Inteligente y trabajador", vocabulary:"inteligente = intelligent; tonto/a = silly; trabajador/a = hard-working; perezoso/a = lazy", sentences:[
        ["Mi madre es inteligente","My mother is intelligent"],
        ["Mi padre es trabajador","My father is hard-working"],
        ["Mi hermana es trabajadora","My sister is hard-working"],
        ["Su hermano es un poco perezoso","Her brother is a little lazy"],
        ["Mi amigo es un poco tonto","My friend is a little silly"]
      ]},
      {title:"Interesante y aburrido", vocabulary:"interesante = interesting; aburrido/a = boring; pero = but", sentences:[
        ["Mi amiga es interesante","My friend is interesting"],
        ["Mi primo es aburrido","My cousin is boring"],
        ["Mi hermano es inteligente pero perezoso","My brother is intelligent but lazy"],
        ["Mi hermana es introvertida pero simpática","My sister is introverted but nice"],
        ["Mis amigos son interesantes y trabajadores","My friends are interesting and hard-working"]
      ]}
    ]
  },
  {
    title:"Más detalles y comparaciones",
    parts:[
      {title:"Joven y viejo", vocabulary:"joven = young; viejo/a = old", sentences:[
        ["Mi hermano es joven","My brother is young"],
        ["Mi hermana es joven","My sister is young"],
        ["Mi perro es viejo","My dog is old"],
        ["Mi gata es vieja","My female cat is old"],
        ["Mis amigos son jóvenes","My friends are young"]
      ]},
      {title:"Importante e irrelevante", vocabulary:"importante = important; irrelevante = irrelevant; la información = information", sentences:[
        ["Mi familia es importante","My family is important"],
        ["Mis amigos son importantes","My friends are important"],
        ["La información es importante","The information is important"],
        ["La información es irrelevante","The information is irrelevant"],
        ["La pregunta es importante","The question is important"]
      ]},
      {title:"Fácil y difícil", vocabulary:"fácil = easy; difícil = difficult; la pregunta = question; la actividad = activity", sentences:[
        ["La pregunta es fácil","The question is easy"],
        ["La actividad es difícil","The activity is difficult"],
        ["Las preguntas son fáciles","The questions are easy"],
        ["Las actividades son difíciles","The activities are difficult"],
        ["Esta pregunta es un poco difícil","This question is a little difficult"]
      ]},
      {title:"Muchos y pocos", vocabulary:"muchos/as = many; pocos/as = few", sentences:[
        ["Tengo muchos amigos","I have many friends"],
        ["Mi hermana tiene muchas amigas","My sister has many friends (female)"],
        ["Mi primo tiene pocos perros","My cousin has few dogs"],
        ["Nuestra familia tiene pocas mascotas","Our family has few pets"],
        ["Mis abuelos tienen muchos nietos","My grandparents have many grandchildren"]
      ]},
      {title:"Como", vocabulary:"como = like, as", sentences:[
        ["Mi hermano es alto como mi padre","My brother is tall like my father"],
        ["Mi hermana es simpática como mi madre","My sister is nice like my mother"],
        ["Mi perro es pequeño como tu gato","My dog is small like your cat"],
        ["Mi amiga es inteligente como su hermana","My friend is intelligent like her sister"],
        ["Mis primos son trabajadores como mis tíos","My cousins are hard-working like my uncles"]
      ]}
    ]
  },
  {
    title:"Mi familia y mis amigos",
    parts:[
      {title:"Mi familia", vocabulary:"Repaso de descripciones físicas", sentences:[
        ["Mi padre es alto y delgado","My father is tall and thin"],
        ["Mi madre es baja y guapa","My mother is short and pretty"],
        ["Mi hermano es joven y alto","My brother is young and tall"],
        ["Mis hermanas son altas y delgadas","My sisters are tall and thin"],
        ["Mi primo es un poco bajo","My cousin is a little short"]
      ]},
      {title:"El pelo y los ojos", vocabulary:"Repaso de pelo, ojos y colores", sentences:[
        ["Mi madre tiene el pelo negro y los ojos verdes","My mother has black hair and green eyes"],
        ["Mi padre tiene barba y los ojos cafés","My father has a beard and brown eyes"],
        ["Mi hermana es rubia y tiene los ojos azules","My sister is blond and has blue eyes"],
        ["Mi abuelo tiene el pelo blanco y lentes","My grandfather has white hair and glasses"],
        ["Mi gato tiene las orejas pequeñas y los ojos verdes","My cat has small ears and green eyes"]
      ]},
      {title:"Mi mejor amigo", vocabulary:"Repaso de personalidad", sentences:[
        ["Mi mejor amigo es simpático y trabajador","My best friend is nice and hard-working"],
        ["Mi mejor amiga es inteligente e introvertida","My best friend is intelligent and introverted"],
        ["Su hermano es extrovertido y simpático","Her brother is extroverted and nice"],
        ["Sus amigas son interesantes y trabajadoras","Her friends are interesting and hard-working"],
        ["Mi primo es inteligente pero un poco perezoso","My cousin is intelligent but a little lazy"]
      ]},
      {title:"Comparamos", vocabulary:"Repaso de como, y, pero, muy y un poco", sentences:[
        ["Mi hermana es alta como mi madre","My sister is tall like my mother"],
        ["Mi hermano es muy simpático pero introvertido","My brother is very nice but introverted"],
        ["Mi perro es pequeño como tu gato","My dog is small like your cat"],
        ["Mi amiga es un poco introvertida pero trabajadora","My friend is a little introverted but hard-working"],
        ["Mis amigos son jóvenes y muy inteligentes","My friends are young and very intelligent"]
      ]},
      {title:"Reto final", vocabulary:"Repaso de familia, amigos y mascotas", sentences:[
        ["Nuestra familia es grande y tenemos dos perros pequeños","Our family is big and we have two small dogs"],
        ["Mi mejor amiga tiene el pelo negro y su gato es blanco","My best friend has black hair and her cat is white"],
        ["Mis padres son trabajadores y tienen muchas amigas","My parents are hard-working and have many friends (female)"],
        ["Mi hermano es alto como mi padre pero tiene los ojos verdes","My brother is tall like my father but has green eyes"],
        ["Mis amigos son simpáticos y sus perros también son pequeños","My friends are nice and their dogs are also small"]
      ]}
    ]
  }
];

for (const activity of ADJETIVOS_BORRADOR) {
  activity.parts.forEach((part, partIndex) => {
    const comprehension = part.sentences.map(([spanish, english], index) => {
      if (index >= 5 - partIndex) {
        return {type:index < 3 ? "write" : "order", en:english, answer:spanish};
      }
      const options = part.sentences
        .filter((_, optionIndex) => optionIndex !== index)
        .slice(0, 3)
        .map(([, translation]) => translation);
      options.push(english);
      return index % 2 === 0
        ? {type:"choice", es:spanish, options, answer:english}
        : {type:"listen", audio:spanish, options, answer:english};
    });
    const production = part.sentences.map(([spanish, english], index) => {
      if (index < 3) return {type:"order", en:english, answer:spanish};
      if (index === 3) return {type:"write", en:english, answer:spanish};
      return {type:"dictation", audio:spanish, answer:spanish};
    });
    part.items = [...comprehension, ...production];
  });
}

if (typeof module !== "undefined") module.exports = ADJETIVOS_BORRADOR;
