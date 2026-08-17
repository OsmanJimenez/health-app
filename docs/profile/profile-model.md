# Modelo de perfil

Obligatorios: usuario, nombre visible, sistema de unidades, actividad, intención general y fechas. Opcionales: biografía (240 caracteres), nacimiento, altura (50–300 cm) y peso (20–500 kg).

La persistencia usa `numeric`, unidades canónicas y checks equivalentes al dominio. `user_preferences` conserva únicamente `system`, `light` o `dark`. RLS permite select/insert/update de la fila propia a usuarios autenticados; `anon` no tiene acceso y no existe delete cliente.

No se guardan correo, país, ciudad, teléfono, género, diagnóstico, medicamentos ni información médica.
