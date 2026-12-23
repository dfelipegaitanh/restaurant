# Registro de Imágenes — Módulo `/recipes`

## Estado Actual (Cobertura Completa)

**Imágenes faltantes para lanzar `/recipes`: `0`.**

### 1. Catálogo de platos — **68 / 68** (`public/images/products/<productId>.jpeg`)
- **Hamburguesas Criollas:** 16 / 16 imágenes (`11` originales + `5` nuevas)
- **Perros Calientes Salvajes:** 15 / 15 imágenes (`10` originales + `5` nuevas)
- **Salchipapas Monumentales:** 16 / 16 imágenes (`10` originales + `6` nuevas, incl. `salchipapa-bogotana-mixta`)
- **Pizzas Carnívoras:** 10 / 10 imágenes (0 cebolla, 0 piña, 0 veggie)
- **Acompañamientos & Entradas:** 4 / 4 imágenes existentes
- **Bebidas Artesanales:** 5 / 5 imágenes existentes
- **Postres Rápidos:** 2 / 2 imágenes existentes

### 2. Fotos de apoyo para salsas, adobos, masas y bases — **30 / 30** (`public/images/bases/<id>.jpeg`)
Todas las bases centralizadas en `lib/recipes/data/shared-bases.ts` incluyen foto de referencia visual y tarjeta emergente de receta rápida (`SauceQuickHoverCard`) al hacer hover, foco o toque:
- `hogao-campesino.jpeg`
- `tartara-casa.jpeg`
- `suero-cebollino.jpeg`
- `salsa-pina-calada.jpeg`
- `guasacaca-llanera.jpeg`
- `salsa-encocada-pacifico.jpeg`
- `aji-mani-pastuso.jpeg`
- `emulsion-lulo-valluno.jpeg`
- `bbq-panela-naranja.jpeg`
- `salsa-ajo-cilantro.jpeg`
- `adobo-criollo-res.jpeg`
- `marinado-suero-pollo.jpeg`
- `salsa-cuatro-quesos.jpeg`
- `aji-tomate-arbol.jpeg`
- `chimichurri-cimarron.jpeg`
- `tartara-santandereana.jpeg`
- `adobo-barril-llanero.jpeg`
- `dip-cafe-caramelo.jpeg`
- `mayo-ajo-asado.jpeg`
- `cebolla-encurtida.jpeg`
- `reduccion-bocadillo-aji.jpeg`
- `crema-guascas-rolita.jpeg`
- `mayo-trufa-cilantro.jpeg`
- `dulce-moras-septima.jpeg`
- `adobo-brutal-salchipapa.jpeg`
- `salsa-rosada-casa.jpeg`
- `salsa-pomodoro-pizza.jpeg`
- `mantequilla-ajo-bordes.jpeg`
- `masa-clasica-pizza.jpeg`
- `masa-borde-queso.jpeg`

---

## Mejoras Visuales Opcionales Futuras (Pendientes)

Ninguna de estas bloquea el uso del módulo; son ideas para enriquecer todavía más la guía visual de cocina para principiantes:

### 1. Referencias de puntos críticos de cocción (diagramas o foto comparativa)
- **Hamburguesa smash:** comparación visual de costra café oscura vs. carne cocida al vapor por moverla temprano.
- **Chicharrón / panceta:** piel con ampollas doradas crocantes vs. piel gomosa.
- **Camarones:** forma correcta en `"C"` (opaco, jugoso) vs. sobrecocido en `"O"` (cauchosos).
- **Huevo de codorniz / criollo:** clara cuajada sin bordes quemados.

### 2. Vistas cenitales intermedias de emplatado
- Secuencia paso a paso de capas (`Capa 1` → `Capa N`) para los platos más complejos (`paisa-montanera`, `valluna-aborrajada`, `salchipapa-paisa`, `salchipapa-marina`).
