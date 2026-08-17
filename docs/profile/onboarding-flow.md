# Flujo de onboarding

```mermaid
flowchart TD
  A[Registro] --> B[Confirmación]
  B --> C[Login]
  C --> D[Consultar perfil]
  D -->|Ausente o incompleto| E[Onboarding]
  E --> F[Completar perfil y preferencias]
  F --> G[Aplicación]
  D -->|Completo| G
```

Los pasos son bienvenida, perfil y preferencias/resumen. Al avanzar se persiste el perfil incompleto; al finalizar se guarda tema y se fija `onboarding_completed_at`. Los guards resuelven el destino sin mostrar temporalmente la aplicación protegida.
