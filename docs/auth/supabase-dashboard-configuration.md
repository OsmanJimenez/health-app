# Configuración manual del Dashboard Supabase

Estado: pendiente de comprobación manual por el propietario.

En **Authentication → Sign In / Providers → Email**:

- habilitar Email;
- permitir nuevos registros;
- activar Confirm Email;
- mantener Anonymous sign-ins deshabilitado.

En **Authentication → URL Configuration** registrar:

- `http://localhost:8100/auth/callback`
- `com.atomix.healthapp://auth/callback`

La aplicación solo necesita Project URL y publishable key. Nunca uses secret/service role, contraseña de base, JWT secret o Personal Access Token en el cliente.
