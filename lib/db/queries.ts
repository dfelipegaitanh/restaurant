// ============================================================================
// lib/db/queries.ts — Fast-Casual Kiosk & KDS Database Operations
// ============================================================================

import { getDb, DbClient } from './index';
import {
  CategoryWithProducts,
  Product,
  OrderStatus,
  OrderSummary,
  OrderItemDetail,
  OrderItemInput,
  OrderItemModifiers,
  OrderItemModifiersInput,
} from '@/types/domain';
import {
  AVAILABLE_EXTRAS,
  COMBO_DISCOUNT_CAD,
  isMainDish,
} from '@/lib/kiosk/cart';

const EXTRAS_BY_ID = new Map(AVAILABLE_EXTRAS.map((e) => [e.id, e]));

const ORDER_ITEMS_SELECT_SQL = `
  SELECT oi.id, oi.order_id, oi.product_id, p.name as product_name,
         oi.quantity, oi.unit_price, oi.subtotal, oi.modifiers,
         oi.notes, oi.combo_parent_id, oi.status
  FROM order_items oi
  JOIN products p ON oi.product_id = p.id
`;

function normalizeModifiers(raw: unknown): OrderItemModifiers {
  let parsed: any = raw;
  if (typeof raw === 'string') {
    try {
      parsed = JSON.parse(raw);
    } catch {
      parsed = null;
    }
  }
  const without = Array.isArray(parsed?.without)
    ? parsed.without.filter((w: unknown): w is string => typeof w === 'string' && w.trim().length > 0)
    : [];
  const extras = Array.isArray(parsed?.extras)
    ? parsed.extras
        .filter((e: any) => e && typeof e.id === 'string' && typeof e.name === 'string')
        .map((e: any) => ({
          id: e.id,
          name: e.name,
          price: Number(e.price) || 0,
        }))
    : [];
  return { without, extras };
}

function mapOrderItemRow(row: any): OrderItemDetail {
  return {
    id: row.id,
    product_id: row.product_id,
    product_name: row.product_name,
    quantity: Number(row.quantity),
    unit_price: Number(row.unit_price),
    subtotal: Number(row.subtotal),
    status: row.status,
    modifiers: normalizeModifiers(row.modifiers),
    notes: row.notes || null,
    combo_parent_id: row.combo_parent_id || null,
  };
}

function mapOrderRow(o: any, items: OrderItemDetail[]): OrderSummary {
  return {
    id: o.id,
    order_number: Number(o.order_number),
    idempotency_key: o.idempotency_key,
    customer_name: o.customer_name || null,
    status: o.status,
    combo_discount: Number(o.combo_discount ?? 0),
    total_amount: Number(o.total_amount),
    created_at: new Date(o.created_at).toISOString(),
    updated_at: new Date(o.updated_at).toISOString(),
    items,
  };
}

function normalizeNotes(notes?: string): string | null {
  if (typeof notes !== 'string') return null;
  const trimmed = notes.trim().slice(0, 240);
  return trimmed.length > 0 ? trimmed : null;
}

function resolveModifiers(input?: OrderItemModifiersInput): {
  modifiers: OrderItemModifiers;
  extrasUnitCost: number;
} {
  const withoutSet = new Set<string>();
  if (Array.isArray(input?.without)) {
    for (const w of input.without) {
      if (typeof w === 'string') {
        const cleaned = w.trim().slice(0, 100);
        if (cleaned) withoutSet.add(cleaned);
      }
    }
  }

  const extrasSnapshots: OrderItemModifiers['extras'] = [];
  const seenExtras = new Set<string>();
  let extrasUnitCost = 0;

  if (Array.isArray(input?.extras)) {
    for (const extraId of input.extras) {
      if (typeof extraId !== 'string' || seenExtras.has(extraId)) continue;
      const catalogExtra = EXTRAS_BY_ID.get(extraId);
      if (!catalogExtra) {
        throw new Error(`Invalid extra modifier ID: ${extraId}`);
      }
      seenExtras.add(extraId);
      extrasSnapshots.push({
        id: catalogExtra.id,
        name: catalogExtra.name,
        price: catalogExtra.price,
      });
      extrasUnitCost = Number((extrasUnitCost + catalogExtra.price).toFixed(2));
    }
  }

  return {
    modifiers: {
      without: Array.from(withoutSet),
      extras: extrasSnapshots,
    },
    extrasUnitCost,
  };
}

export interface CreateOrderParams {
  idempotency_key: string;
  customer_name?: string;
  items: OrderItemInput[];
}

export interface CreatedOrderResult {
  order: OrderSummary;
  replayed: boolean;
}

// ----------------------------------------------------------------------------
// 1. MENU & CATALOG QUERIES
// ----------------------------------------------------------------------------

export async function getMenu(): Promise<{
  categories: CategoryWithProducts[];
  products: Product[];
}> {
  const db = await getDb();

  // 1. Fetch active categories ordered by display_order
  const catRes = await db.query(`
    SELECT id, name, display_order, is_active, created_at
    FROM categories
    WHERE is_active = TRUE
    ORDER BY display_order ASC;
  `);

  // 2. Fetch available products
  const prodRes = await db.query(`
    SELECT 
      p.id,
      p.category_id,
      c.name as category,
      p.name,
      p.description,
      p.base_price,
      p.image_url,
      p.is_available,
      p.created_at,
      p.updated_at
    FROM products p
    JOIN categories c ON c.id = p.category_id
    WHERE p.is_available = TRUE
    ORDER BY p.name ASC;
  `);

  const products: Product[] = prodRes.rows.map((r: any) => ({
    id: r.id,
    category_id: r.category_id,
    category: r.category,
    name: r.name,
    description: r.description || '',
    base_price: Number(r.base_price),
    image_url: r.image_url || '🍽️',
    is_available: r.is_available,
    created_at: new Date(r.created_at).toISOString(),
    updated_at: new Date(r.updated_at).toISOString(),
  }));

  const categoryMap = new Map<string, CategoryWithProducts>();
  for (const c of catRes.rows) {
    categoryMap.set(c.id, {
      id: c.id,
      name: c.name,
      display_order: Number(c.display_order),
      is_active: c.is_active,
      created_at: new Date(c.created_at).toISOString(),
      products: [],
    });
  }

  for (const prod of products) {
    const cat = categoryMap.get(prod.category_id);
    if (cat) {
      cat.products.push(prod);
    }
  }

  return {
    categories: Array.from(categoryMap.values()),
    products,
  };
}

// ----------------------------------------------------------------------------
// 2. ATOMIC ORDER INGESTION (KIOSK FAST-CASUAL WITH IDEMPOTENCY)
// ----------------------------------------------------------------------------

export async function fetchFullOrderByIdempotencyKey(
  client: DbClient,
  idempotencyKey: string
): Promise<OrderSummary | null> {
  const orderRes = await client.query(
    `SELECT id, order_number, idempotency_key, customer_name, status, combo_discount, total_amount, created_at, updated_at
     FROM orders
     WHERE idempotency_key = $1`,
    [idempotencyKey]
  );

  if (orderRes.rows.length === 0) return null;
  const o = orderRes.rows[0];

  const itemsRes = await client.query(
    `${ORDER_ITEMS_SELECT_SQL}
     WHERE oi.order_id = $1
     ORDER BY oi.created_at ASC, (oi.combo_parent_id IS NOT NULL) ASC, oi.id ASC`,
    [o.id]
  );

  return mapOrderRow(o, itemsRes.rows.map(mapOrderItemRow));
}

interface ProcessedLineItem {
  product_id: string;
  product_name: string;
  quantity: number;
  unit_price: number;
  subtotal: number;
  modifiers: OrderItemModifiers;
  notes: string | null;
  children: Array<{
    product_id: string;
    product_name: string;
    quantity: number;
    unit_price: number;
    subtotal: number;
    modifiers: OrderItemModifiers;
    notes: string | null;
  }>;
}

export async function createOrderAtomic(params: CreateOrderParams): Promise<CreatedOrderResult> {
  const db = await getDb();

  // 1. Fast check if idempotency_key already exists
  const existingOrder = await fetchFullOrderByIdempotencyKey(db, params.idempotency_key);
  if (existingOrder) {
    return { order: existingOrder, replayed: true };
  }

  // 2. Validate items array
  if (!Array.isArray(params.items) || params.items.length === 0) {
    throw new Error('Order must contain at least one item');
  }

  // 3. Collect all parent + combo child product IDs for authoritative server-side pricing
  const productIdSet = new Set<string>();
  for (const item of params.items) {
    productIdSet.add(item.product_id);
    if (Array.isArray(item.combo_children)) {
      for (const child of item.combo_children) {
        if (child?.product_id) productIdSet.add(child.product_id);
      }
    }
  }

  const productsRes = await db.query(
    `SELECT id, category_id, name, base_price, is_available FROM products WHERE id = ANY($1::text[])`,
    [Array.from(productIdSet)]
  );
  const productMap = new Map(productsRes.rows.map((p) => [p.id, p]));

  let grossTotal = 0;
  let comboDiscount = 0;
  const processedItems: ProcessedLineItem[] = [];

  for (const item of params.items) {
    if (typeof item.quantity !== 'number' || item.quantity <= 0 || !Number.isInteger(item.quantity)) {
      throw new Error('Item quantity must be a positive integer');
    }

    const prod = productMap.get(item.product_id);
    if (!prod || !prod.is_available) {
      throw new Error(`Invalid or unavailable product_id: ${item.product_id}`);
    }

    const { modifiers, extrasUnitCost } = resolveModifiers(item.modifiers);
    const notes = normalizeNotes(item.notes);
    const unitPrice = Number((Number(prod.base_price) + extrasUnitCost).toFixed(2));
    const subtotal = Number((unitPrice * item.quantity).toFixed(2));
    grossTotal = Number((grossTotal + subtotal).toFixed(2));

    const processedChildren: ProcessedLineItem['children'] = [];
    const comboChildren = Array.isArray(item.combo_children) ? item.combo_children : [];

    if (comboChildren.length > 0) {
      if (!isMainDish(prod.category_id)) {
        throw new Error(`Product ${prod.id} is not eligible for Combo Criollo`);
      }
      if (item.quantity !== 1) {
        throw new Error('Combo bundle parent lines must have quantity 1');
      }

      let hasSide = false;
      let hasDrink = false;

      for (const child of comboChildren) {
        const childProd = productMap.get(child?.product_id);
        if (!childProd || !childProd.is_available) {
          throw new Error(`Invalid or unavailable combo child product_id: ${child?.product_id}`);
        }
        if (childProd.category_id === 'sides') hasSide = true;
        if (childProd.category_id === 'drinks') hasDrink = true;

        const childResolved = resolveModifiers(child.modifiers);
        const childNotes = normalizeNotes(child.notes);
        const childUnitPrice = Number((Number(childProd.base_price) + childResolved.extrasUnitCost).toFixed(2));
        grossTotal = Number((grossTotal + childUnitPrice).toFixed(2));

        processedChildren.push({
          product_id: childProd.id,
          product_name: childProd.name,
          quantity: 1,
          unit_price: childUnitPrice,
          subtotal: childUnitPrice,
          modifiers: childResolved.modifiers,
          notes: childNotes,
        });
      }

      if (!hasSide || !hasDrink) {
        throw new Error('Combo Criollo requires both 1 side and 1 drink');
      }

      comboDiscount = Number((comboDiscount + COMBO_DISCOUNT_CAD).toFixed(2));
    }

    processedItems.push({
      product_id: prod.id,
      product_name: prod.name,
      quantity: item.quantity,
      unit_price: unitPrice,
      subtotal,
      modifiers,
      notes,
      children: processedChildren,
    });
  }

  const orderTotal = Math.max(0, Number((grossTotal - comboDiscount).toFixed(2)));

  // 4. Atomic transaction insertion
  return await db.transaction(async (tx) => {
    const orderInsert = await tx.query(
      `INSERT INTO orders (idempotency_key, customer_name, status, combo_discount, total_amount, created_at, updated_at)
       VALUES ($1, $2, 'PENDING', $3, $4, NOW(), NOW())
       ON CONFLICT (idempotency_key) DO NOTHING
       RETURNING id, order_number, idempotency_key, customer_name, status, combo_discount, total_amount, created_at, updated_at`,
      [params.idempotency_key, params.customer_name || null, comboDiscount, orderTotal]
    );

    if (orderInsert.rows.length === 0) {
      const replayed = await fetchFullOrderByIdempotencyKey(tx, params.idempotency_key);
      if (!replayed) throw new Error('Concurrent order creation collision resolution failed');
      return { order: replayed, replayed: true };
    }

    const orderRow = orderInsert.rows[0];
    const orderId = orderRow.id;
    const insertedItems: OrderItemDetail[] = [];

    for (const pItem of processedItems) {
      const parentInsert = await tx.query(
        `INSERT INTO order_items (order_id, product_id, quantity, unit_price, subtotal, modifiers, notes, combo_parent_id, status, created_at)
         VALUES ($1, $2, $3, $4, $5, $6::jsonb, $7, NULL, 'PENDING', clock_timestamp())
         RETURNING id`,
        [
          orderId,
          pItem.product_id,
          pItem.quantity,
          pItem.unit_price,
          pItem.subtotal,
          JSON.stringify(pItem.modifiers),
          pItem.notes,
        ]
      );

      const parentId = parentInsert.rows[0].id as string;
      insertedItems.push({
        id: parentId,
        product_id: pItem.product_id,
        product_name: pItem.product_name,
        quantity: pItem.quantity,
        unit_price: pItem.unit_price,
        subtotal: pItem.subtotal,
        status: 'PENDING',
        modifiers: pItem.modifiers,
        notes: pItem.notes,
        combo_parent_id: null,
      });

      for (const child of pItem.children) {
        const childInsert = await tx.query(
          `INSERT INTO order_items (order_id, product_id, quantity, unit_price, subtotal, modifiers, notes, combo_parent_id, status, created_at)
           VALUES ($1, $2, $3, $4, $5, $6::jsonb, $7, $8, 'PENDING', clock_timestamp())
           RETURNING id`,
          [
            orderId,
            child.product_id,
            child.quantity,
            child.unit_price,
            child.subtotal,
            JSON.stringify(child.modifiers),
            child.notes,
            parentId,
          ]
        );

        insertedItems.push({
          id: childInsert.rows[0].id,
          product_id: child.product_id,
          product_name: child.product_name,
          quantity: child.quantity,
          unit_price: child.unit_price,
          subtotal: child.subtotal,
          status: 'PENDING',
          modifiers: child.modifiers,
          notes: child.notes,
          combo_parent_id: parentId,
        });
      }
    }

    return { order: mapOrderRow(orderRow, insertedItems), replayed: false };
  });
}

// ----------------------------------------------------------------------------
// 3. KITCHEN KDS QUERIES & STATUS TRANSITIONS
// ----------------------------------------------------------------------------

export async function getKitchenOrders(): Promise<OrderSummary[]> {
  const db = await getDb();

  const ordersRes = await db.query(`
    SELECT id, order_number, idempotency_key, customer_name, status, combo_discount, total_amount, created_at, updated_at
    FROM orders
    WHERE status IN ('PENDING', 'IN_PREP', 'READY')
    ORDER BY created_at ASC;
  `);

  if (ordersRes.rows.length === 0) return [];

  const orderIds = ordersRes.rows.map((o) => o.id);
  const itemsRes = await db.query(
    `${ORDER_ITEMS_SELECT_SQL}
     WHERE oi.order_id = ANY($1::text[])
     ORDER BY oi.created_at ASC, (oi.combo_parent_id IS NOT NULL) ASC, oi.id ASC`,
    [orderIds]
  );

  const itemsByOrder = new Map<string, OrderItemDetail[]>();
  for (const row of itemsRes.rows) {
    if (!itemsByOrder.has(row.order_id)) itemsByOrder.set(row.order_id, []);
    itemsByOrder.get(row.order_id)!.push(mapOrderItemRow(row));
  }

  return ordersRes.rows.map((o: any) => mapOrderRow(o, itemsByOrder.get(o.id) || []));
}

const VALID_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  PENDING: ['IN_PREP', 'CANCELLED'],
  IN_PREP: ['READY', 'CANCELLED'],
  READY: ['SERVED', 'CANCELLED'],
  SERVED: [],
  CANCELLED: [],
};

export async function updateOrderStatus(
  orderId: string,
  newStatus: OrderStatus
): Promise<{ order: OrderSummary; oldStatus: OrderStatus }> {
  const db = await getDb();

  const orderRes = await db.query(`SELECT id, status FROM orders WHERE id = $1`, [orderId]);
  if (orderRes.rows.length === 0) {
    throw new Error('Order not found');
  }

  const currentOrder = orderRes.rows[0];
  const oldStatus: OrderStatus = currentOrder.status;

  if (oldStatus === newStatus) {
    const full = await fetchFullOrderById(orderId);
    return { order: full, oldStatus };
  }

  const allowed = VALID_TRANSITIONS[oldStatus] || [];
  if (!allowed.includes(newStatus)) {
    throw new Error(`Invalid status transition from '${oldStatus}' to '${newStatus}'`);
  }

  await db.transaction(async (tx) => {
    await tx.query(
      `UPDATE orders SET status = $1, updated_at = NOW() WHERE id = $2`,
      [newStatus, orderId]
    );
    await tx.query(
      `UPDATE order_items SET status = $1 WHERE order_id = $2`,
      [newStatus, orderId]
    );
  });

  const updatedOrder = await fetchFullOrderById(orderId);
  return { order: updatedOrder, oldStatus };
}

export async function fetchFullOrderById(orderId: string): Promise<OrderSummary> {
  const db = await getDb();
  const orderRes = await db.query(
    `SELECT id, order_number, idempotency_key, customer_name, status, combo_discount, total_amount, created_at, updated_at
     FROM orders WHERE id = $1`,
    [orderId]
  );

  if (orderRes.rows.length === 0) throw new Error('Order not found');
  const o = orderRes.rows[0];

  const itemsRes = await db.query(
    `${ORDER_ITEMS_SELECT_SQL}
     WHERE oi.order_id = $1
     ORDER BY oi.created_at ASC, (oi.combo_parent_id IS NOT NULL) ASC, oi.id ASC`,
    [o.id]
  );

  return mapOrderRow(o, itemsRes.rows.map(mapOrderItemRow));
}
