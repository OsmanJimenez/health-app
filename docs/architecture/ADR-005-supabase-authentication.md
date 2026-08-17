# ADR-005: autenticación Supabase obligatoria

## Estado

Aceptado — 2026-07-18.

## Decisión

Health App usa correo/contraseña, confirmación obligatoria y excluye acceso anónimo. `AuthRepository` mantiene tokens y tipos Supabase fuera de `core`; casos de uso puros alimentan un store de presentación con Signals. Guards protegen rutas y la navegación usa únicamente retornos internos validados.

Supabase Auth usa PKCE, sesión persistida/renovada por el SDK y callbacks web o mediante `com.atomix.healthapp://auth/callback`. Android procesa cold y warm starts con Capacitor App. No se exponen tokens ni se intenta enumerar cuentas.

## Consecuencias

RLS sigue siendo autorización efectiva. Antes de publicar con datos sensibles se evaluará almacenamiento seguro nativo de tokens. SMTP gratuito, configuración remota de redirects y secuestro de custom schemes son riesgos operativos conocidos; App Links podrán evaluarse más adelante.
