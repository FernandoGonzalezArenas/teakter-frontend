<!-- README.md de el Frontend de teakter -->

# Teakter (Frontend) - Red social multimedia

Proyecto frontend para la plataforma teakter, consumiendo la API desarrollada en Spring Boot, implementando paginas como principal, reproductores de videos cortos y largos, perfil, entre otras. Utilizando una arquitectura de componentes reutilizables escritos en lenguaje TypeScript, React y Next.js.

## Arquitectura y flujo de la aplicación

La arquitectura de la aplicación frontend es basada en componentes reutilizables, utilizando `fetch` y `axios` para consumir el API.

- Al ejecutar y abrir la aplicación, inicia con la pagina principal mostrando videos subidos si existen, y con opciones en la parte superior para registrarse, iniciar sesión, cambiar el tema oscuro/claro y un botón para acceder a los shorts (videos cortos).
- Para subir videos o interactuar en la pagina se debe tener una cuenta y para registrarse se debe entrar a la opcion con el mismo nombre en la parte superior de la pagina. Una vez ingresados los datos y al dar Al boton registrarse, se enviara un email de verificacion al correo registrado para poder acceder a la cuenta.
- Una vez verificado el email, se puede iniciar sesión desde la opcion con el mismo nombre para posteriormente subir videos, editar el perfil o interactuar con videos de otros usuarios.
- Al entrar a un video largo, el cursor es capturado por el reproductor para accesibilidad y se puede avanzar en el video con flechas izquierda o derecha. Ademas cuenta con botones para las mismas acciones y hacia abajo esta el área para interactuar con likes, suscripciones, comentarios o entrar a el perfil de el canal propietario de el video.
- En los short es un comportamiento similar para avanzar en el video con flechas izquierda o derecha y ademas con las flechas arriba o abajo se cambia de video gracias a que el cursor es atrapado por el reproductor. Tambien estan las opciones para interactuar a la derecha de el video.
- Se puede acceder y editar el perfil propio, podiendo agregar una descripcion y foto de perfil, ademas de gestionar la privacidad de los videos gustados o de los canales a los que se esta suscrito.
- Los administradores de la plataforma tienen un panel específico para borrar o mantener videos y cuentas reportadas por los usuarios a través de un boton de reporte en videos y el perfil de los usuarios.

## Instrucciones de ejecucion

- 1.- Clonar el proyecto
- 2.- Agregar la variable de entorno de la direccion de el backend
- 3.- En la carpeta de el proyecto ejecutar el comando `npm run dev`
- 4.- Finalmente acceder a la direccion donde esté la aplicación, si es en local es http://localhost:3000

## Métricas y ejemplos de uso

pruebas de funcionamiento realizadas.
