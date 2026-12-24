# Regla de Sincronización Automática del README

Cada vez que se realice un cambio significativo en el código o en la estructura del proyecto, se debe evaluar y actualizar `README.md` (en inglés, manteniendo su estilo técnico y conciso) dentro de la misma tarea, sin esperar a que el usuario lo pida.

## Cuándo SÍ actualizar `README.md`
- Se agregan, eliminan o renombra rutas o módulos (`app/**/page.tsx`).
- Se agregan, modifican o eliminan endpoints de API (`app/api/**/route.ts`) o contratos públicos (`types/domain.ts`, `types/recipes.ts`).
- Cambia el esquema de base de datos (`lib/db/schema.sql`), `CURRENT_SCHEMA_VERSION`, `lib/db/seed.sql` o los conteos de categorías, platos, bases o assets (`public/images/`).
- Cambian reglas de negocio clave (ej. combos, modificadores, restricciones dietarias o umbrales de `<TicketTimer />`).
- Se agregan o cambian scripts en `package.json`, dependencias clave o comandos de arranque/testing.
- Se agregan, modifican o eliminan roles/reglas en `.agents/`.

## Cuándo NO tocar `README.md`
- Ajustes cosméticos de CSS, copy menor o typos.
- Refactors internos que no alteren comportamiento, rutas, contratos ni conteos.
- Cambios experimentales que aún no se han confirmado o integrado.

## Cómo ejecutarlo
1. Editar únicamente las secciones afectadas de `README.md` (sin reescribir el archivo entero).
2. Verificar cada número, ruta, script y nombre de archivo contra el código real antes de guardar.
3. Informar al usuario en una sola línea qué sección del `README.md` se actualizó (junto con el cambio principal).
