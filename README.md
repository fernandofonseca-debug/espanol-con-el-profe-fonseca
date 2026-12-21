# Español con el Profe Fonseca

Una app web adaptable a móviles para enseñar español con lecciones creadas por el docente.

## Primera versión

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

Los datos de ejemplo y los cambios se guardan en el almacenamiento local del navegador. Esta versión es un prototipo funcional para un solo navegador; todavía no sincroniza cuentas entre dispositivos.
