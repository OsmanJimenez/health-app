# Flujos de autenticación

```mermaid
sequenceDiagram
  Usuario->>App: correo y contraseña
  App->>Supabase: signUp + redirect PKCE
  Supabase-->>Usuario: correo de confirmación
  Usuario->>App: callback
  App->>Supabase: intercambia código
  Supabase-->>App: sesión autenticada
```

```mermaid
sequenceDiagram
  Usuario->>App: inicia sesión
  App->>Supabase: signInWithPassword
  Supabase-->>App: usuario o error seguro
  App->>App: /app
```

```mermaid
sequenceDiagram
  Usuario->>App: solicita recuperación
  App->>Supabase: resetPasswordForEmail
  Supabase-->>Usuario: enlace
  Usuario->>App: callback recovery
  App->>Supabase: updateUser(password)
  App->>Supabase: signOut local
```

```mermaid
sequenceDiagram
  App->>Supabase: onAuthStateChange
  App->>Supabase: getSession/getUser
  Supabase-->>App: usuario o sesión ausente
  App->>App: authenticated o anonymous
```
