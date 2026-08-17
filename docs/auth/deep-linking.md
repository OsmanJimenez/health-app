# Deep linking de autenticación

- Scheme: `com.atomix.healthapp`
- Host: `auth`
- Path: `/callback`
- Web local: `http://localhost:8100/auth/callback`

El manifest declara un intent filter `BROWSABLE`. `App.getLaunchUrl()` cubre cold start y `appUrlOpen` cubre la aplicación abierta o en segundo plano. El listener acepta únicamente el origen nativo exacto, deduplica URLs y delega al caso de uso; el parser valida también los orígenes web locales antes de interpretar código, hash o sesión.

Validación segura:

```bash
adb shell am start -a android.intent.action.VIEW -d "com.atomix.healthapp://auth/callback?error_code=manual_validation" com.atomix.healthapp
```

No incluyas tokens reales en comandos ni logs.
