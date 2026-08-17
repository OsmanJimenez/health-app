# Health App

Health App es una aplicación Android de seguimiento nutricional personal. Permite consultar productos, registrar alimentos por fecha y momento de comida, conservar snapshots nutricionales, configurar objetivos diarios y visualizar historial y tendencias.

Está construida con Angular standalone, Ionic, Material Design 3, Capacitor y Supabase. El producto es descriptivo: no diagnostica, no prescribe dietas y no sustituye la atención de profesionales de salud.

## Estado del producto

El MVP incluye autenticación, onboarding, catálogo global, productos privados, búsqueda unificada, diario, objetivos, historial, favoritos, recientes, configuración de cuenta y compilación Android.

Las pruebas automatizadas se ejecutarán al final del proyecto cuando lo indique el responsable. Antes de publicar todavía se requiere revisión legal, catálogo nutricional real validado, SMTP propio y firma Android de producción.

## Funciones y flujos

### Cuenta y sesión

- Registro mediante correo y contraseña con Supabase Auth.
- Confirmación de correo mediante enlace y deep link móvil.
- Inicio y cierre de sesión.
- Recuperación y actualización de contraseña.
- Persistencia y renovación de sesión.
- Cierre automático si Supabase informa que la sesión dejó de ser válida.
- Separación entre rutas de invitado, usuario autenticado y recuperación de contraseña.

Flujo de alta:

1. El usuario registra correo, contraseña y aceptación de términos.
2. Supabase crea la identidad y, si la confirmación está activa, envía el correo.
3. El enlace abre `com.atomix.healthapp://auth/callback` en Android o `/auth/callback` en web local.
4. La app intercambia y conserva la sesión.
5. El guard conduce al onboarding obligatorio.
6. Al completar el perfil se habilita el shell principal.

### Onboarding, perfil y preferencias

- Nombre visible obligatorio.
- Fecha de nacimiento, estatura, peso y biografía opcionales.
- Nivel de actividad y objetivo general.
- Sistema métrico o imperial.
- Tema claro, oscuro o igual al sistema.
- Perfil editable después del onboarding.
- Datos privados aislados por usuario mediante RLS.

### Catálogo y productos

La aplicación diferencia dos orígenes:

- **Global:** catálogo común administrado en Supabase, con categoría, marca, nutrientes, porciones, estado de verificación e imagen.
- **Personal:** producto creado por el usuario, privado y visible únicamente para su propietario.

Funciones disponibles:

- Búsqueda paginada y con cancelación lógica de respuestas obsoletas.
- Filtros por origen y categoría.
- Detalle nutricional por cantidad de referencia.
- Etiqueta de verificación del producto global.
- Creación y edición de productos personales.
- Fotografía personal en bucket privado.
- Porciones equivalentes y porción predeterminada.
- Desactivación segura en lugar de borrado destructivo.
- Favoritos privados.
- Recientes registrados después de agregar correctamente al diario.

Un producto inactivo no puede utilizarse en entradas nuevas. Las entradas históricas siguen disponibles porque almacenan un snapshot.

### Diario de alimentación

- Consulta por fecha; no permite seleccionar fechas futuras.
- Momentos predeterminados: desayuno, almuerzo, cena y snacks.
- Secciones personalizadas como media mañana, merienda o postentreno.
- Creación, renombrado, orden y retiro de secciones personales.
- Selección unificada de productos globales y privados.
- Registro por cantidad de referencia o porción compatible.
- Vista previa de nutrientes antes de guardar.
- Edición y eliminación de entradas.
- Totales por comida y por día.
- Cobertura nutricional completa, parcial o no disponible.

Cada entrada conserva nombre, cantidad, unidad, referencia y nutrientes existentes al guardar. Cambiar o desactivar el producto posteriormente no reescribe el pasado.

### Objetivos nutricionales

- Energía, proteína, carbohidratos, grasas, fibra, azúcar y sodio.
- Valores opcionales: el usuario puede configurar sólo los que necesita.
- Versionado por fecha de vigencia.
- Un cambio crea una nueva referencia y no altera comparaciones históricas.
- Comparación neutral: por debajo, dentro de referencia o por encima.
- Información faltante tratada como desconocida, no como cero.

### Historial y tendencias

- Periodos de 7, 30 y 90 días.
- Mes actual y mes anterior.
- Rango personalizado de máximo 366 días.
- Días calendario, días con registros, entradas y totales.
- Promedio por día calendario y por día registrado.
- Selección de nutriente sin repetir la consulta al servidor.
- Gráfica SVG accesible y alternativa textual.
- Comparación entre mitades del periodo con diferencia absoluta y porcentual cuando aplica.
- Evaluación frente al objetivo vigente en cada fecha.
- Navegación desde un día del historial hacia su diario.

### Configuración, privacidad y cuenta

- Acceso a perfil, objetivos, historial y apariencia.
- Consulta del borrador de privacidad.
- Herramientas de datos y cierre de sesión.
- Eliminación de datos implementada en la capa de base de datos mediante operaciones protegidas.

Los textos legales son borradores técnicos y deben ser revisados antes de publicar.

## Navegación

El shell autenticado mantiene tres destinos principales:

- **Diario**: fecha, resumen, momentos de comida y registros.
- **Productos**: búsqueda unificada, catálogo, personales, favoritos y recientes.
- **Perfil**: información personal, objetivos, historial y configuración.

Las páginas secundarias usan encabezados Ionic con retroceso. En pantallas estrechas se oculta el texto del botón para evitar saltos de línea. Los campos y acciones se construyen sobre componentes Ionic personalizados con tokens Material 3.

## UX y diseño responsive

- Ancho de contenido global máximo de 1120 px.
- Gutters fluidos y respeto por safe areas.
- Layout desde 320 px hasta escritorio.
- Grids que cambian entre una y varias columnas.
- Acciones apiladas en móvil estrecho.
- Objetivos táctiles de al menos 48 px.
- Tema claro, oscuro y del sistema.
- Estados diferenciados de carga, vacío, error y reintento.
- Pull-to-refresh en listados principales.
- Fechas mediante `ion-datetime`.
- No se comunica información parcial como un total exacto.

## Arquitectura

```text
presentation ────────→ core
data ────────────────→ core
composition root ────→ presentation + data + core
Supabase/Capacitor ──→ data
```

- `src/app/core`: entidades, value objects, reglas, contratos y casos de uso sin dependencia de Angular o Supabase.
- `src/app/data`: datasources, DTO, mappers, repositorios, Supabase Auth, PostgreSQL y Storage.
- `src/app/presentation`: páginas Ionic, stores con Signals, guards y componentes.
- `src/app/app.config.ts`: composition root e inyección de dependencias.
- `supabase/migrations`: esquema, funciones, RLS, Storage y cambios de datos desplegables.
- `supabase/seed.sql`: datos locales reconstruibles; no se despliega automáticamente al remoto.
- `android`: proyecto nativo generado e integrado mediante Capacitor.

Los stores coordinan UI y casos de uso, pero las reglas nutricionales viven en `core`. Los mappers son responsables de convertir timestamps, unidades y DTO externos a tipos de dominio.

## Modelo funcional de datos

Áreas principales:

- Catálogo: nutrientes, categorías, marcas, productos, perfiles nutricionales, nutrientes por producto y porciones.
- Usuario: identidad de Supabase Auth, perfil y preferencias.
- Productos privados: propiedad, imagen, activación y edición del usuario.
- Diario: entradas con snapshots y secciones personales.
- Objetivos: versiones con vigencia temporal.
- Experiencia: favoritos y productos recientes.

RLS utiliza `auth.uid()` para impedir acceso cruzado. El frontend sólo contiene una publishable key; nunca deben incluirse `service_role`, claves secretas, contraseña de Postgres o tokens personales.

Para detalles de migraciones, seeds y carga del catálogo real consulta [supabase/README.md](supabase/README.md).

## Requisitos

- Node.js `>=22 <25`.
- npm `>=10`.
- Docker y acceso al socket sólo para validar migraciones con Supabase local.
- Supabase CLI.
- Android Studio con Android SDK.
- Java 21 recomendado para Gradle. En esta máquina puede utilizarse `/opt/android-studio/jbr`.

## Instalación y ejecución web

```bash
npm ci
npm start
```

La web de desarrollo abre en `http://localhost:8100` y utiliza el proyecto Supabase remoto. Las cuentas y datos creados durante desarrollo son reales. El stack local sólo se inicia deliberadamente para validar migraciones.

Configuraciones:

- `src/environments/supabase.remote.ts`: URL remota y publishable key compartidas.
- `src/environments/environment.ts` y `environment.prod.ts`: ambos utilizan el proyecto remoto.
- `.env.example`: referencia para variables de herramientas; `.env` no se versiona.

Una publishable/anon key puede existir en el cliente. Una secret key o `service_role` jamás puede hacerlo.

## Comandos de calidad y compilación

```bash
npm run format:check
npm run lint
npm run build
npm run android:sync
npm run supabase:lint
npm run supabase:migrations
```

No ejecutes las unitarias hasta que el responsable del proyecto habilite esa etapa.

## Android

Sincronizar y abrir Android Studio:

```bash
npm run android:sync
npm run android:open
```

Compilar desde terminal en esta máquina:

```bash
cd android
JAVA_HOME=/opt/android-studio/jbr \
ANDROID_HOME=/home/armando/Android/Sdk \
ANDROID_SDK_ROOT=/home/armando/Android/Sdk \
PATH=/opt/android-studio/jbr/bin:/home/armando/Android/Sdk/platform-tools:$PATH \
./gradlew assembleDebug assembleRelease
```

Artefactos:

- `android/app/build/outputs/apk/debug/app-debug.apk`: instalable de pruebas y firmado con clave debug.
- `android/app/build/outputs/apk/release/app-release-unsigned.apk`: release compilado pero no distribuible hasta firmarlo.

Para Play Store se requiere un keystore privado, configuración de firma, incremento de `versionCode`/`versionName` y preferiblemente un AAB firmado. El keystore y sus contraseñas nunca se versionan.

Para generar directamente el APK debug sin abrir Android Studio:

```bash
npm run android:apk
```

Este script fija el JDK 21 y el SDK Android utilizados en esta estación de trabajo, por lo que también funciona desde tareas de VS Code que no heredan las variables de la terminal interactiva.

## Producción y registro de usuarios

El build de producción apunta a `https://kfgqezzwmkzzbhtidqgr.supabase.co`. Supabase tiene habilitados registro por email y confirmación de correo.

Antes del lanzamiento:

1. Autorizar `com.atomix.healthapp://auth/callback` en Authentication → URL Configuration.
2. Configurar SMTP propio y remitente verificado.
3. Personalizar plantillas de confirmación y recuperación.
4. Publicar políticas de privacidad y términos revisados legalmente.
5. Cargar un catálogo real con trazabilidad siguiendo `supabase/README.md`.
6. Firmar el release y probar instalación, deep links y recuperación en un dispositivo físico.

## Operación y resolución de problemas

- **403 en `/auth/v1/user`**: la sesión ya no es válida; la aplicación debe limpiar sesión y volver al login.
- **Usuarios locales desaparecen**: `supabase db reset` reconstruye Auth local y elimina sus identidades.
- **Producto no disponible**: comprueba sesión, activación, RLS, origen y RPC `get_product_for_diary`.
- **Android usa localhost**: `127.0.0.1` dentro del dispositivo no apunta al computador; usa el remoto o una dirección alcanzable.
- **Gradle falla con major version 69**: se está usando Java 25; utiliza Java 21.
- **SDK location not found**: define `ANDROID_HOME`/`ANDROID_SDK_ROOT` o `sdk.dir` en `android/local.properties` sin versionar rutas personales.
- **Confirmación no vuelve a la app**: revisa redirect permitido, intent filter y que el enlace use el scheme exacto.

## Limitaciones actuales

- El catálogo local activo v3 contiene 105 productos trazables y curados desde USDA FoodData Central; su publicación remota continúa pendiente de aprobación explícita.
- No existen diagnóstico, recomendaciones automáticas ni puntuaciones de salud.
- No se incluyen actividad física, agua, sueño, peso histórico, PDF o CSV.
- La exactitud depende de la fuente y cobertura nutricional del producto.
- No hay versión iOS ni PWA dentro del alcance actual.
- La revisión legal, firma de producción, SMTP y pruebas finales siguen pendientes.
