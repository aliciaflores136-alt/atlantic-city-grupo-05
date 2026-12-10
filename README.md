# Modernización del Sistema de Gestión de Clientes en Atlantic City

Proyecto académico del Grupo 05 de IDAT, segundo ciclo. Este piloto permite buscar la ficha de un cliente, consultar sus visitas, registrar juegos y pagos, seguir el uso de una cortesía y atender consultas. Funciona en la computadora donde se instala y usa datos de demostración.

Para descargar la misma versión del piloto que se usó en la entrega, abre [el código comprobado del Grupo 05](https://github.com/aliciaflores136-alt/atlantic-city-grupo-05/tree/711223066a85c0ad4764b78740a566f0e3dd766f). El portal está en esta rama. En la base de práctica, el filtro de reportes del 1 al 30 de noviembre con mínimo 2 muestra dos visitas y S/ 80 de gasto para C001 con los datos iniciales.

## Primera instalación en Windows

**Antes de empezar**, ten instalado Node.js 22.12 o posterior con npm y asegúrate de que MySQL Server 8 esté iniciado. Necesitas Internet para descargar las dependencias y una cuenta de MySQL con permiso para crear la base, sus tablas y sus registros. MySQL Workbench es opcional.

1. **Descarga el proyecto.** En GitHub, abre **Code → Download ZIP**. En Windows, haz clic derecho en el ZIP y elige **Extraer todo**. Abre la carpeta extraída hasta que veas los archivos **PREPARAR.bat** e **INICIAR.bat**.
2. **Haz doble clic en PREPARAR.bat.** La primera vez se abre el Bloc de notas con el archivo de configuración `.env`. Escribe tus datos a la derecha del signo `=` en estas dos líneas:

   | Línea | Qué debes escribir |
   |---|---|
   | `MYSQL_USUARIO=` | El usuario con el que te conectas a MySQL en esta computadora. |
   | `MYSQL_CLAVE=` | La contraseña de ese usuario de MySQL. Si contiene espacios o el signo `#`, escríbela entre comillas dobles. |

3. **Guarda el archivo y cierra el Bloc de notas.** La ventana de preparación continuará sola. Creará la base `atlantic_city_final` y cargará los datos de ejemplo. Busca la línea **Cuenta nueva (Administrador)** y guarda en privado la **contraseña inicial de `lrojas`**. Esa es la que usarás en la página de Atlantic City. Espera a ver **«Base preparada. Los registros existentes se conservaron.»** antes de cerrar la ventana.
4. **Haz doble clic en INICIAR.bat.** Cuando aparezca una línea que empieza con **Abre http**, copia la dirección completa en tu navegador. Deja la ventana abierta mientras usas el sistema.
5. **Ingresa y comprueba la instalación.** En la página de acceso, escribe `lrojas` y su contraseña inicial. Abre **Panel principal → Clientes**, busca el documento `70000002` y selecciona **Ver detalle**. Si ves la ficha **C002**, la instalación ya permite consultar los datos de ejemplo.

## Portal del cliente y área del personal

Al actualizar una instalación anterior, cierra el servidor, conserva tu archivo `.env` y ejecuta **PREPARAR.bat** una vez. Después abre **INICIAR.bat**. La preparación agrega el acceso del cliente y permite registrar consultas que vienen directamente del portal.

1. El administrador ingresa por **Acceso del personal**. En **Clientes** busca el documento de práctica `70000002`, abre **Ver detalle → Acceso al portal del cliente** y genera una clave. Entrégala al titular en privado. Generar otra invalida la anterior.
2. En otra ventana privada abre la dirección de inicio y elige **Soy cliente · Abrir mi portal**. Ingresa la clave. En **Mis promociones** se muestran las campañas vigentes asignadas a esa ficha. En **Mis consultas → Nueva consulta**, escribe y envía una pregunta.
3. Desde la ventana del personal, abre **Atención → Ver seguimiento**, registra la respuesta, selecciona el estado y guarda. El cliente vuelve a pulsar **Mis consultas** para ver la respuesta.
4. Para mostrar una campaña, el administrador abre **Promociones → Administrar campañas del piloto**, elige un segmento con clientes activos, revisa los destinatarios y guarda la campaña con vigencia actual. Los clientes incluidos la ven en su portal.

## Para volver a entrar otro día

En la misma computadora, inicia MySQL, haz doble clic en **INICIAR.bat** y abre la dirección que muestra la ventana. Usa tu cuenta de Atlantic City y su contraseña actual. Si cambias de computadora, sigue la **primera instalación** en ese equipo. Cada instalación nueva genera sus propias contraseñas y guarda sus datos localmente.

## Si aparece un problema

| Qué ves | Qué hacer |
|---|---|
| La ventana pide instalar Node.js. | Instala Node.js 22.12 o posterior con npm. Después vuelve a abrir **PREPARAR.bat**. |
| La preparación falla al conectar con MySQL. | Comprueba que MySQL Server esté iniciado. Abre el archivo `.env` de la carpeta del proyecto con el Bloc de notas, revisa `MYSQL_USUARIO` y `MYSQL_CLAVE`, guarda y vuelve a abrir **PREPARAR.bat**. |
| Al iniciar aparece `listen EACCES` o `EADDRINUSE` junto a `127.0.0.1:3000`. | Sigue los pasos de [Cambiar el puerto en Windows](#cambiar-el-puerto-en-windows). |
| Al repetir la preparación ya no aparece la contraseña de `lrojas`. | La preparación conserva las cuentas existentes y solo muestra claves para cuentas nuevas. Usa la contraseña que guardaste o la que elegiste después en **Mi cuenta**. |
| Al ingresar aparece «Credenciales incorrectas o cuenta inactiva». | Usa la clave de Atlantic City de esta instalación. Si perdiste la de `lrojas`, sigue los pasos para [restablecer la contraseña](#restablecer-la-contraseña-de-lrojas-en-windows). |

### Restablecer la contraseña de lrojas en Windows

Si **PREPARAR.bat** muestra «Base preparada. Los registros existentes se conservaron», la preparación terminó correctamente. La contraseña inicial solo aparece cuando se crea la cuenta. La clave de MySQL del archivo `.env` sirve para conectar el programa con la base de datos.

Si administras esta instalación y perdiste la clave de `lrojas`:

1. Cierra la ventana de **INICIAR.bat** si el sistema está abierto. Deja MySQL encendido.
2. Abre la carpeta donde están **PREPARAR.bat** e **INICIAR.bat**. Haz clic en la barra de direcciones del Explorador de archivos, escribe `cmd` y pulsa **Enter**.
3. Copia la línea completa del siguiente bloque, pégala en la ventana negra y pulsa **Enter** una sola vez. El comando cambia únicamente la contraseña de `lrojas` si la cuenta y su empleado están activos.

```cmd
node --env-file=.env -e "const {pool}=require('./servidor/base'); const {hash}=require('./servidor/reglas'); const clave=require('node:crypto').randomBytes(12).toString('base64url'); (async()=>{const [r]=await pool.execute('UPDATE USUARIOS u JOIN EMPLEADOS e ON e.IdEmpleado=u.IdEmpleado SET u.ClaveHash=? WHERE u.NombreUsuario=? AND u.Estado=? AND e.Estado=?',[await hash(clave),'lrojas','A','A']); console.log(r.affectedRows===1?'Nueva clave de lrojas: '+clave:'No se encontro una cuenta y empleado activos para lrojas.');})().catch(e=>console.error('Error:',e.code||e.message)).finally(()=>pool.end());"
```

4. Cuando veas **Nueva clave de lrojas**, guarda en privado la clave que aparece después de los dos puntos. Ejecuta **INICIAR.bat**, abre la dirección que indica e ingresa con `lrojas` y esa clave. Después puedes elegir tu propia contraseña en **Mi cuenta**.

Si el comando indica que no encontró la cuenta y el empleado activos, comprueba que abriste la carpeta que usas para iniciar el sistema. Si es la correcta, pide al responsable de la instalación que revise el estado de la cuenta y del empleado.

### Cambiar el puerto en Windows

Si la preparación mostró «Base preparada» y el error aparece al abrir **INICIAR.bat** o al ejecutar `npm start`, basta con cambiar el puerto de la página y volver a iniciarla. En `127.0.0.1:3000`, **3000** es el puerto que el programa intentó usar.

1. Si la ventana dice «Presione una tecla para continuar», presiona **Enter**. En el Explorador de archivos, abre la carpeta donde ves **INICIAR.bat**.
2. Haz clic en la barra de direcciones de esa carpeta, escribe `cmd` y presiona **Enter**. En la ventana negra escribe `notepad .env` y presiona **Enter** para abrir la configuración de esta computadora.
3. Busca la línea que empieza con `PORT=` y cámbiala a `PORT=8081`. Si falta, agrégala al final. La línea `MYSQL_PORT` configura la conexión a la base de datos. Guarda con **Ctrl + S** y cierra el Bloc de notas.
4. En la misma ventana negra escribe `npm start` y presiona **Enter**. Cuando aparezca **Abre http**, copia la dirección completa en el navegador y deja la ventana abierta.
5. Si aparece el mismo error con **8081**, prueba con `PORT=8082`, guarda y vuelve a iniciar. Usa siempre la dirección que muestre el programa al arrancar.

## Qué se puede probar en el piloto

| Pantalla | Ejemplo |
|---|---|
| Clientes | Buscar una ficha por documento, actualizar sus datos y consultar su historial. |
| Marketing, dentro de Clientes | Con el rol Administrador, seleccionar el segmento de la campaña de cortesía. |
| Visitas y juegos | Registrar una visita con sus juegos, gastos, premios y pagos. Si se aplica un cupón, la entrada debe ser igual o posterior a su aceptación. La visita y sus movimientos se guardan juntos. |
| Atención al cliente | Abrir un caso, registrar una respuesta y actualizar su estado. |
| Inicio | Consultar los totales de clientes, visitas y casos pendientes de resolución. |
| Reportes | Consultar actividad y usos por periodo. El mínimo de visitas filtra la tabla de clientes. |
| Mi cuenta | Cambiar la contraseña propia. El administrador también puede gestionar otras cuentas. |

<details>
<summary><strong>Para revisar el código y ejecutar las pruebas</strong></summary>

La versión final usa HTML, CSS, JavaScript y Bootstrap para las pantallas, Node.js con Express para el servidor y MySQL 8 para guardar los datos. Flask se utilizó en una etapa anterior.

| Carpeta | Qué contiene |
|---|---|
| `FrontEnd/paginas` y `FrontEnd/js` | Pantallas y acciones de los botones y formularios. |
| `servidor` | Inicio de la aplicación, rutas, validaciones, visitas, reportes y conexión a MySQL. |
| `base_datos` | Estructura de las tablas, datos de demostración y consultas. El piloto parte de 20 tablas base y 105 filas de referencia. La preparación incorpora dos tablas de campaña y una tabla de acceso al portal (23 tablas en total). |
| `pruebas` | Verificaciones de las reglas, las cuentas y la conexión entre la aplicación y MySQL. |

**Inicio por terminal.** Como alternativa a los archivos de Windows, abre una terminal en la carpeta que contiene `package.json`. En la primera instalación, copia `.env.example` con el nombre `.env`, completa los datos de MySQL y ejecuta estos comandos, uno por uno:

```sh
npm install
npm run preparar
npm start
```

**Pruebas.** Con MySQL iniciado y la configuración lista, abre **COMPROBAR.bat**. Primero ejecuta `npm test` para comprobar reglas y cuentas. Después ejecuta `npm run verificar:mysql`, que crea una base de ensayo separada con el prefijo `ac_ensayo_`. Para probar la campaña, usa una fecha dentro de su vigencia, del 01/11/2026 al 31/12/2027. Para revisar el piloto en Workbench, selecciona `atlantic_city_final` como esquema predeterminado y abre `base_datos/comprobar.sql`.

**Cuentas.** Las cuentas de ejemplo incluyen `lrojas` (Administrador) y `rdiaz` (Operador). En **Mi cuenta**, cada usuario puede confirmar su contraseña actual y elegir una nueva de 12 a 128 caracteres. El cambio cierra sus sesiones anteriores. El administrador puede restablecer claves ajenas y activar o desactivar cuentas confirmando su propia contraseña. La aplicación impide desactivar la cuenta propia o activar la de un empleado inactivo. Las sesiones caducan a las ocho horas o al reiniciar el servidor. Las pruebas automáticas de cuentas simulan la conexión. Para comprobar el guardado real de una nueva clave, cambia la contraseña en la página y vuelve a ingresar con ella.

Conserva `package-lock.json` para compartir las versiones de las dependencias. Guarda en privado el archivo `.env`, las contraseñas y cualquier respaldo de la base que contenga datos de acceso.

</details>


## Promociones y seguimiento para la exposición
Abre **Promociones** en el menú. Cada ficha incluye su canal y enlace público. **Registrar consulta** lleva el asunto a Atención. Elige el cliente de práctica, escribe la consulta y guarda. En **Atención al cliente**, elige un estado, abre **Ver seguimiento** y guarda la respuesta. **Todos** recupera la lista completa.

Con la cuenta de administrador, entra en **Promociones → Administrar campañas del piloto**. Elige una referencia, define el beneficio y las fechas de la práctica, selecciona el segmento y pulsa **Ver destinatarios**. Opcionalmente, completa los tres campos del filtro de visitas. **Crear y asignar al segmento** guarda las asignaciones en MySQL. En una nueva visita del cliente, la campaña aparece en el selector del juego. La participación, los premios y los canjes reales dependen del operador. El piloto solo registra la práctica.

Las tres pruebas del plan se ejecutan con `npm run test:actividad5`.
