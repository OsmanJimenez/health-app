# ADR-006: perfil privado y onboarding

El perfil funcional vive separado de Supabase Auth; no duplica correo ni solicita país. Se crea explícitamente, sin trigger en `auth.users`, y su finalización se deriva de `onboarding_completed_at`.

Altura y peso se conservan canónicamente en centímetros y kilogramos. Preferencias se separan del perfil y solo persisten tema. RLS limita cada fila a `auth.uid()` y no concede borrado. Guards impiden acceder a `/app` sin onboarding y abrir `/onboarding` cuando ya está completo.

Los campos corporales y biografía son opcionales. No se almacenan ubicación, género, diagnósticos, medicación ni otros datos médicos. Perfil, preferencia y finalización se guardan en llamadas idempotentes separadas; si una falla, el onboarding permanece incompleto y puede reintentarse.
