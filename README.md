# Profe Fonseca: Español

Una app web adaptable a móviles para enseñar español con lecciones creadas por el docente.

## Inicio

La página de inicio muestra los temas en el centro. Al abrir «La familia» aparecen sus seis actividades; las Actividades 2 a 6 se desbloquean al aprobar, respectivamente, las cinco partes de la Actividad anterior.

El tema «Adjetivos descriptivos» tiene cinco actividades secuenciales. Las Actividades 2 a 5 se desbloquean al aprobar las cinco partes de la actividad anterior. Las introducciones presentan palabras nuevas en tarjetas con traducción; en las frases, muestran su significado al pasar el cursor o tocarlas. Hay ejercicios de escucha y dictado con grabaciones, sin voz del dispositivo. En la Actividad 1, los controles de audio opcionales sin grabación aparecen deshabilitados.

Los temas «Verbos "-er" / "-ir"», «Expresiones con "tener"», «Los pasatiempos», «El verbo "ir a"», «Verbos de cambio radical», «El verbo "gustar"», «Verbos irregulares "yo"» y «Presente progresivo» aparecen como próximos; todavía no tienen actividades.

La Actividad 1 usa `adjetivos-1.html` y `adjetivos-1-data.js`: tiene cinco partes de 12 ejercicios. Las demás usan `adjetivos-borrador.js`. Esta versión guarda sus calificaciones en `adjetivos-1-v3`; las versiones anteriores permanecen en `adjetivos-1` y `adjetivos-1-v2`, pero ya no desbloquean la Actividad 2. Se mantiene `adjetivos-vista.html` como referencia del borrador original.

`adjetivos-audio.js` relaciona las palabras y frases con las rutas exactas de sus grabaciones. Las formas como `alto/a` se presentan en tarjetas separadas y necesitan una entrada por forma. Una parte exige escuchar todas sus tarjetas cuando todas están configuradas; si falta alguna, permite empezar mientras se completa. Si falla la reproducción, muestra un aviso. Al añadir una grabación, inclúyela en el índice y aumenta la versión del script en `adjetivos.html`. El despliegue copia los MP3 de la raíz y la carpeta `audio/`.

## Prototipo docente

- Panel docente con resumen del aula, estudiantes y actividad.
- Crear, editar, publicar y filtrar lecciones con una pregunta de opción múltiple.
- Vista de estudiante para practicar lecciones y consultar sus logros.
- Seguimiento de respuestas y progreso guardado en el navegador.

## Ejecutar localmente

No requiere dependencias. Abre `index.html` en un navegador o sirve la carpeta con un servidor estático:

```sh
python3 -m http.server 8000
```

Después visita `http://localhost:8000`.

Sin iniciar sesión, el progreso de las actividades se guarda solo en el navegador.

## Cuentas y progreso

En la página principal, «Iniciar sesión con Google» permite guardar el progreso de La familia y Adjetivos descriptivos en la cuenta del estudiante. El progreso local anterior permanece separado y no se importa; vuelve a estar disponible al cerrar sesión. Una cuenta nueva comienza sin progreso de actividades, incluso si ya tiene puntos en `prueba.html`.

El progreso se guarda en el campo `avance` de `estudiantes/{uid}/progreso/general`, sin modificar los puntos de la prueba. Los documentos `operacion-*` de la misma colección evitan aplicar dos veces los cambios pendientes. No deben borrarse mientras un navegador pueda tener cambios pendientes.

Se necesita conexión para abrir el progreso de una cuenta. Si se interrumpe al guardar, la página avisa y conserva los cambios pendientes en ese navegador; vuelve a conectarte y reintenta antes de cerrar sesión o borrar los datos del navegador. Los resultados de otros dispositivos se cargan al abrir o recargar una página; las mejores calificaciones se conservan al combinar avances.

Habilita Google en Firebase Authentication, autoriza el dominio de GitHub Pages (y `localhost` para pruebas locales) y configura Firestore. Las reglas deben permitir acceso a `estudiantes/{uid}/progreso/*` solo cuando el usuario autenticado tenga ese mismo UID. No uses las reglas de prueba abiertas de Firestore en producción.

## Panel del profesor

`profesor.html` muestra el progreso de todos los estudiantes y permite descargarlo como CSV. Solo admite la cuenta `ferfonsegon@gmail.com`; la protección real de los datos son las reglas de Firestore. Antes de usarlo, publica el contenido de `firestore.rules` en Firebase Console → Firestore Database → Reglas.

El correo se guarda cuando el estudiante abre la app con su sesión iniciada, por lo que aparece vacío para quienes no hayan vuelto a entrar. El nombre y el correo los envía el navegador del estudiante, así que no son una prueba de identidad. Si Excel muestra todo en una columna, importa el archivo con Datos → Desde texto/CSV y elige la coma como separador.

Para probar una rama sin publicar en la página principal, abre la rama localmente con el servidor anterior y visita `http://localhost:8000`. GitHub Pages solo publica automáticamente los cambios de `main`.

## Prueba de Firebase

La página independiente `prueba.html` permite probar el inicio de sesión con Google y guardar puntos en Firestore. No sincroniza el progreso de las actividades. Para usarla, habilita Google en Firebase Authentication, autoriza el dominio de GitHub Pages y configura Firestore y sus reglas de acceso.

## La familia

La Actividad 2, «Esta es mi familia», se abre al aprobar las cinco partes de la Actividad 1 en el mismo navegador. Cada actividad guarda sus calificaciones por separado en `profe-fonseca`. El avance anterior de la Actividad 1 se migra automáticamente; los resultados de la versión anterior de la Actividad 2 permanecen en `hola-es-2`, pero no se aplican a sus partes nuevas. El contenido se puede editar en `familia-2-data.js`. Los audios sin grabación utilizan la voz en español del dispositivo.

La Actividad 3, «Mi familia y tu familia», se desbloquea al aprobar las cinco partes de la Actividad 2. Su contenido se edita en `familia-3-data.js` y su progreso se guarda por separado. Las frases sin grabación utilizan la voz en español del dispositivo.

La Actividad 4, «Nuestras mascotas», se desbloquea al aprobar la Actividad 3. Su contenido y las tablas de posesivos y del verbo tener se editan en `familia-4-data.js`.

La Actividad 5, «Familia y amigos», se desbloquea al aprobar la Actividad 4. Su contenido se edita en `familia-5-data.js`.

La Actividad 6, «Repaso de la familia», se desbloquea al aprobar la Actividad 5. Sus cinco partes reúnen frases y grabaciones de las actividades anteriores en `familia-6-data.js`, de las más cortas a las más largas.

Las páginas de actividades reutilizan el encabezado (`activity-header`, `activity-title`) y los botones de `activity-ui.css`. Para nuevas actividades, incluye esa hoja de estilos y usa `activity-button--primary`, `activity-button--progress` o `activity-button--danger` según corresponda.

Para comprobar la migración del progreso y el contenido de la Actividad 2, ejecuta `node --test tests/familia-2.test.js`.
