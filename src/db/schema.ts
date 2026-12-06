import Dexie, { type EntityTable } from 'dexie';
import type {
  AppSettings, CashNote, Category, Customer, DiningTable, DiscountPreset, Order, PointsRow, Product,
  Receivable, ReceivablePayment, Shift, Staff, StockMovement, User, Voucher,
} from '../types';

export class RestoDB extends Dexie {
  settings!: EntityTable<AppSettings, 'id'>;
  categories!: EntityTable<Category, 'id'>;
  products!: EntityTable<Product, 'id'>;
  orders!: EntityTable<Order, 'id'>;
  customers!: EntityTable<Customer, 'id'>;
  points!: EntityTable<PointsRow, 'id'>;
  receivables!: EntityTable<Receivable, 'id'>;
  receivablePayments!: EntityTable<ReceivablePayment, 'id'>;
  stockMovements!: EntityTable<StockMovement, 'id'>;
  cashNotes!: EntityTable<CashNote, 'id'>;
  shifts!: EntityTable<Shift, 'id'>;
  vouchers!: EntityTable<Voucher, 'id'>;
  discounts!: EntityTable<DiscountPreset, 'id'>;
  diningTables!: EntityTable<DiningTable, 'id'>;
  users!: EntityTable<User, 'id'>;
  staff!: EntityTable<Staff, 'id'>;

  constructor() {
    super('resto-pos');
    this.version(1).stores({
      settings: 'id',
      categories: 'id, sortOrder',
      products: 'id, categoryId, barcode, sku, name',
      orders: 'id, createdAt, status, paymentStatus, customerId, tableId, shiftId, paidAt',
      customers: 'id, name, phone',
      points: 'id, customerId, orderId',
      receivables: 'id, orderId, customerId',
      receivablePayments: 'id, receivableId, shiftId',
      stockMovements: 'id, productId, createdAt',
      cashNotes: 'id, date, type, shiftId',
      shifts: 'id, openedAt, closedAt',
      vouchers: 'id, &code',
      discounts: 'id',
      diningTables: 'id, name',
      users: 'id',
      staff: 'id',
    });
  }
}

export const db = new RestoDB();

/** All table names, used by backup and "Hapus Semua Data". */
export const TABLES = db.tables.map((t) => t.name);
