import { subDays, subMinutes } from 'date-fns';
import { uid, orderId } from '../lib/id';
import { pointsEarned } from '../services/loyalty';
import type { AppSettings, CashNote, BusinessType, Category, Customer, OptionGroup, Order, OrderLine, Product } from '../types';
import { withTotals } from './repositories/orders';
import { db } from './schema';

type Row = [name: string, cat: string, price: number, cost: number, extra?: Partial<Product>];

const kopiOptions = (): OptionGroup[] => [
  { id: uid(), name: 'Ukuran', type: 'single', required: true, options: [{ id: uid(), name: 'S', priceDelta: 0 }, { id: uid(), name: 'M', priceDelta: 4000 }, { id: uid(), name: 'L', priceDelta: 8000 }] },
  { id: uid(), name: 'Es atau Panas', type: 'single', required: true, options: [{ id: uid(), name: 'Es', priceDelta: 0 }, { id: uid(), name: 'Panas', priceDelta: 0 }] },
  { id: uid(), name: 'Level Gula', type: 'single', required: false, options: [{ id: uid(), name: 'Normal', priceDelta: 0 }, { id: uid(), name: 'Kurang', priceDelta: 0 }, { id: uid(), name: 'Tanpa', priceDelta: 0 }] },
  { id: uid(), name: 'Tambah', type: 'multiple', required: false, options: [{ id: uid(), name: 'Extra Shot', priceDelta: 5000 }, { id: uid(), name: 'Oat Milk', priceDelta: 6000 }] },
];

const stock = (n: number): Partial<Product> => ({ trackStock: true, stock: n, minStock: 5 });

const DATA: Record<Exclude<BusinessType, 'custom'>, { unit: string; rows: Row[] }> = {
  cafe: { unit: 'porsi', rows: [
    ['Espresso', 'Kopi', 15000, 5000, { unit: 'gelas' }], ['Americano', 'Kopi', 18000, 6000, { unit: 'gelas', favorite: true }],
    ['Kopi Susu Gula Aren', 'Kopi', 20000, 7500, { unit: 'gelas', favorite: true }], ['Cappuccino', 'Kopi', 24000, 8500, { unit: 'gelas' }],
    ['Caffe Latte', 'Kopi', 25000, 9000, { unit: 'gelas' }], ['Matcha Latte', 'Non-Kopi', 26000, 10000, { unit: 'gelas' }],
    ['Coklat Dingin', 'Non-Kopi', 22000, 8000, { unit: 'gelas' }], ['Teh Tarik', 'Non-Kopi', 16000, 5000, { unit: 'gelas' }],
    ['Nasi Goreng Spesial', 'Makanan Berat', 32000, 13000, { ...stock(40), favorite: true }], ['Mie Goreng Ayam', 'Makanan Berat', 28000, 11000, stock(35)],
    ['Ayam Bakar Madu', 'Makanan Berat', 38000, 16000, stock(20)], ['Spaghetti Carbonara', 'Makanan Berat', 35000, 14000, stock(4)],
    ['Kentang Goreng', 'Snack', 18000, 6000, stock(100)], ['Roti Bakar Coklat Keju', 'Snack', 17000, 6000, stock(30)],
    ['Pisang Goreng', 'Snack', 15000, 5000, stock(0)], ['Tiramisu', 'Dessert', 28000, 11000, stock(12)], ['Brownies Es Krim', 'Dessert', 30000, 11500, stock(8)],
  ] },
  warung: { unit: 'porsi', rows: [
    ['Nasi Putih', 'Makanan', 5000, 2000, stock(80)], ['Telur Dadar', 'Makanan', 7000, 3000, stock(40)], ['Ayam Goreng', 'Makanan', 15000, 7000, { ...stock(25), favorite: true }],
    ['Tempe Goreng', 'Makanan', 3000, 1000, stock(60)], ['Mie Instan Rebus', 'Makanan', 10000, 4500, stock(50)],
    ['Es Teh', 'Minuman', 4000, 1000, { unit: 'gelas', favorite: true }], ['Kopi Hitam', 'Minuman', 5000, 1500, { unit: 'gelas' }], ['Air Mineral', 'Minuman', 4000, 2500, { ...stock(48), unit: 'botol' }],
  ] },
  toko: { unit: 'pcs', rows: [
    ['Air Mineral 600ml', 'Minuman', 4000, 2800, { ...stock(120), barcode: '899000000001' }], ['Mie Instan', 'Makanan', 3500, 2800, { ...stock(200), barcode: '899000000002' }],
    ['Kopi Sachet', 'Minuman', 2000, 1400, { ...stock(150), barcode: '899000000003' }], ['Sabun Mandi', 'Kebutuhan Rumah', 5500, 4000, { ...stock(36), barcode: '899000000004' }],
    ['Minyak Goreng 1L', 'Sembako', 18000, 15500, { ...stock(24), barcode: '899000000005', favorite: true }],
    ['Gula Pasir per kg', 'Sembako', 17000, 14500, { ...stock(25.5), unit: 'kg', allowDecimal: true, barcode: '899000000006' }],
    ['Telur per kg', 'Sembako', 28000, 25000, { ...stock(15), unit: 'kg', allowDecimal: true, barcode: '899000000007' }],
    ['Beras per kg', 'Sembako', 14000, 11500, { ...stock(50), unit: 'kg', allowDecimal: true, barcode: '899000000008', favorite: true }],
  ] },
  jasa: { unit: 'kali', rows: [
    ['Potong Rambut', 'Rambut', 35000, 0, { favorite: true }], ['Cukur Jenggot', 'Rambut', 15000, 0], ['Cuci Rambut', 'Rambut', 10000, 2000],
    ['Creambath', 'Perawatan', 60000, 15000], ['Hair Tonic', 'Produk', 45000, 28000, { ...stock(10), unit: 'botol' }],
  ] },
};

const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];

function line(p: Product, qty: number): OrderLine {
  const opts = p.optionGroups.filter((g) => g.required).map((g) => ({ groupName: g.name, optionName: g.options[0].name, priceDelta: g.options[0].priceDelta }));
  return { id: uid(), productId: p.id, name: p.name, unitPrice: p.price, costPrice: p.costPrice, quantity: qty, unit: p.unit, options: opts };
}

/** Loads demo data for the chosen preset. Settings and the owner user already exist. */
export async function seedDemo(type: BusinessType, s: AppSettings, ownerId: string) {
  const set = DATA[type === 'custom' ? 'toko' : type];
  const cats: Category[] = [...new Set(set.rows.map((r) => r[1]))].map((name, i) => ({ id: uid(), name, sortOrder: i }));
  const products: Product[] = set.rows.map(([name, cat, price, cost, extra]) => ({
    id: uid(), name, categoryId: cats.find((c) => c.name === cat)!.id, price, costPrice: cost, unit: set.unit,
    favorite: false, active: true, trackStock: false, stock: 0, minStock: 0, allowDecimal: false,
    optionGroups: type === 'cafe' && cat === 'Kopi' ? kopiOptions() : [], ...extra,
  }));
  const cashierId = uid();
  const customers: Customer[] = [
    ['Budi Santoso', '081234567801'], ['Siti Rahma', '081234567802'], ['Andi Wijaya', '081234567803'], ['Dewi Lestari', '081234567804'], ['Rina Kurnia', '081234567805'],
  ].map(([name, phone], i) => ({ id: uid(), name, phone, isMember: true, kasbonLimit: i < 2 ? 500000 : undefined }));
  const staff = type === 'jasa' ? ['Dimas', 'Raka', 'Bayu'].map((name) => ({ id: uid(), name, active: true })) : [];
  const tables = type === 'cafe' ? [...Array.from({ length: 10 }, (_, i) => ({ id: uid(), name: `Meja ${i + 1}`, area: 'Indoor', seats: 4 })), ...Array.from({ length: 4 }, (_, i) => ({ id: uid(), name: `Teras ${i + 1}`, area: 'Outdoor', seats: 2 }))] : [];

  const orders: Order[] = [];
  const now = new Date();
  const mk = (at: Date, lines: OrderLine[], extra: Partial<Order>): Order => {
    const iso = at.toISOString();
    const base = { id: orderId(), queueNo: orders.length + 1, type: 'take_away', status: 'completed', customerName: '', lines, payments: [], paymentStatus: 'paid', cashierId: pick([ownerId, cashierId]), createdAt: iso, updatedAt: iso, paidAt: iso, ...extra } as Order;
    const o = { ...base, ...withTotals(base, s) } as Order;
    if (o.paymentStatus === 'paid' && !o.payments.length) o.payments = [{ id: uid(), method: pick(['cash', 'cash', 'qris', 'transfer'] as const), amount: o.total, paidAt: iso }];
    return o;
  };
  const sellable = products.filter((p) => !p.trackStock || p.stock > 3);
  const types = s.business.modules.orderTypes ? (['dine_in', 'take_away', 'delivery'] as const) : (['take_away'] as const);
  const count = type === 'cafe' ? 30 : 15;
  for (let i = 0; i < count; i++) {
    const at = subMinutes(subDays(now, 1 + (i % 14)), Math.floor(Math.random() * 600));
    const ls = Array.from({ length: 1 + (i % 4) }, () => { const p = pick(sellable); return line(p, p.allowDecimal ? 1.5 : 1 + (i % 2)); });
    const t = pick([...types]);
    orders.push(mk(at, ls, { type: t, tableId: t === 'dine_in' && tables.length ? pick(tables).id : undefined, customerName: i % 3 ? '' : pick(customers).name, staffId: staff.length ? pick(staff).id : undefined }));
  }
  // Kasbon for the first two customers.
  const receivables = customers.slice(0, 2).map((c, i) => {
    const o = mk(subDays(now, 2 + i), [line(sellable[i], 2)], { customerId: c.id, customerName: c.name });
    o.payments = [{ id: uid(), method: 'kasbon', amount: o.total, paidAt: o.createdAt }];
    orders.push(o);
    return { id: uid(), orderId: o.id, customerId: c.id, amount: o.total, createdAt: o.createdAt };
  });
  // Live orders today across statuses, types, paid and unpaid.
  if (s.business.modules.openBill || s.business.modules.kitchen) {
    const live: [Order['status'], 'paid' | 'unpaid', string][] = [['in_progress', 'unpaid', 'Rudi'], ['ready_to_serve', 'paid', 'Maya'], ['in_progress', 'paid', 'Joko'], ['completed', 'paid', 'Lina'], ['canceled', 'unpaid', 'Tono'], ['ready_to_serve', 'unpaid', 'Sari']];
    live.forEach(([status, pay, name], i) => {
      const t = types[i % types.length];
      const at = subMinutes(now, 5 + i * 12);
      orders.push(mk(at, [line(pick(sellable), 1), line(pick(sellable), 1)], {
        status: s.business.modules.kitchen ? status : status === 'canceled' ? 'canceled' : 'in_progress',
        paymentStatus: pay, paidAt: pay === 'paid' ? at.toISOString() : undefined, type: t, customerName: name,
        tableId: t === 'dine_in' && tables.length ? tables[i].id : undefined, address: t === 'delivery' ? 'Jl. Melati No. 5' : undefined,
        cancelReason: status === 'canceled' ? 'Pelanggan batal' : undefined, staffId: staff.length ? pick(staff).id : undefined,
      }));
    });
  }
  orders.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  // Queue numbers restart every day.
  const perDay = new Map<string, number>();
  for (const o of orders) { const d = new Date(o.createdAt).toDateString(); perDay.set(d, (perDay.get(d) ?? 0) + 1); o.queueNo = perDay.get(d)!; }
  const points = customers.flatMap((c) => {
    const earned = orders.filter((o) => o.customerName === c.name && o.paymentStatus === 'paid').reduce((a, o) => a + pointsEarned(o.total, s.loyalty.spendPerPoint), 0) + 25;
    return [{ id: uid(), customerId: c.id, delta: earned, reason: 'earn' as const, createdAt: subDays(now, 10).toISOString() }];
  });
  const day = (n: number) => subDays(now, n).toISOString();
  const notes = [
    { type: 'out', category: 'Bahan Baku', amount: 350000, note: 'Belanja pasar', date: day(3) },
    { type: 'out', category: 'Listrik', amount: 200000, note: 'Token listrik', date: day(6) },
    { type: 'out', category: 'Lainnya', amount: 45000, note: 'Gas elpiji', date: day(1) },
    { type: 'in', category: 'Lainnya', amount: 100000, note: 'Titip jual', date: day(2) },
  ].map((n) => ({ ...n, id: uid(), method: 'cash', userId: ownerId }) as CashNote);

  await db.transaction('rw', db.tables, async () => {
    await db.categories.bulkAdd(cats);
    await db.products.bulkAdd(products);
    await db.customers.bulkAdd(customers);
    await db.users.add({ id: cashierId, name: 'Kasir 1', role: 'cashier', pin: '111111' });
    await db.staff.bulkAdd(staff);
    await db.diningTables.bulkAdd(tables);
    await db.orders.bulkAdd(orders);
    await db.receivables.bulkAdd(receivables);
    await db.points.bulkAdd(points);
    await db.cashNotes.bulkAdd(notes);
    await db.discounts.bulkAdd([
      { id: uid(), name: 'Member 10%', type: 'percent', value: 10, active: true },
      { id: uid(), name: 'Promo Rp5.000', type: 'amount', value: 5000, active: true },
    ]);
    await db.vouchers.add({ id: uid(), code: 'HEMAT10', type: 'percent', value: 10, minPurchase: 50000, usedCount: 0, active: true });
  });
}
