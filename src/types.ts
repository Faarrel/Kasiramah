export type Role = 'owner' | 'cashier';
export type OrderType = 'dine_in' | 'take_away' | 'delivery';
export type OrderStatus = 'in_progress' | 'ready_to_serve' | 'completed' | 'canceled';
export type PayMethod = 'cash' | 'qris' | 'transfer' | 'kasbon' | 'points';
export type Discount = { type: 'percent' | 'amount'; value: number; label?: string };

export interface Category { id: string; name: string; sortOrder: number }

export interface OptionGroup {
  id: string; name: string;
  type: 'single' | 'multiple'; required: boolean;
  options: { id: string; name: string; priceDelta: number }[];
}

export interface Product {
  id: string; name: string; categoryId: string;
  price: number; costPrice?: number;
  sku?: string; barcode?: string; unit: string;
  photo?: Blob; favorite: boolean; active: boolean;
  trackStock: boolean; stock: number; minStock: number;
  allowDecimal: boolean;
  optionGroups: OptionGroup[];
  soldCount?: number;
}

export interface DiscountPreset { id: string; name: string; type: 'percent' | 'amount'; value: number; active: boolean }

export interface LineOption { groupName: string; optionName: string; priceDelta: number }

export interface OrderLine {
  id: string; productId: string; name: string;
  unitPrice: number; costPrice?: number;
  quantity: number; unit?: string;
  options: LineOption[];
  note?: string;
  discount?: Discount;
}

export interface Payment {
  id: string; method: PayMethod;
  amount: number;
  tendered?: number;
  paidAt: string;
}

export interface Order {
  id: string;
  queueNo: number;
  type: OrderType;
  status: OrderStatus;
  customerId?: string; customerName: string;
  tableId?: string; address?: string; phone?: string;
  lines: OrderLine[];
  note?: string;
  discount?: Discount;
  voucherCode?: string; voucherDiscount?: Discount;
  subtotal: number; discountAmount: number;
  serviceAmount: number; taxAmount: number; roundingAmount: number;
  total: number;
  payments: Payment[];
  paymentStatus: 'unpaid' | 'paid';
  cancelReason?: string;
  cashierId: string; cashierName?: string; staffId?: string; shiftId?: string;
  createdAt: string; paidAt?: string; updatedAt: string;
}

export interface Customer {
  id: string; name: string; phone?: string; email?: string; notes?: string;
  isMember: boolean; kasbonLimit?: number;
}

export interface PointsRow {
  id: string; customerId: string; delta: number;
  reason: 'earn' | 'redeem' | 'adjust'; orderId?: string; createdAt: string;
}

export interface Receivable { id: string; orderId: string; customerId: string; amount: number; createdAt: string; canceled?: boolean }
export interface ReceivablePayment {
  id: string; receivableId: string; amount: number;
  method: 'cash' | 'qris' | 'transfer'; paidAt: string; userId: string; shiftId?: string;
}

export interface StockMovement {
  id: string; productId: string;
  type: 'sale' | 'restock' | 'adjustment' | 'waste' | 'cancel';
  qty: number; note?: string; userId: string; createdAt: string;
}

export interface CashNote {
  id: string; type: 'in' | 'out'; date: string; category: string;
  amount: number; note?: string;
  method: 'cash' | 'qris' | 'transfer';
  shiftId?: string; userId: string;
}

export interface Shift { id: string; userId: string; openedAt: string; closedAt?: string; openingCash: number; countedCash?: number; expectedCash?: number }

export interface Voucher {
  id: string; code: string; type: 'percent' | 'amount'; value: number;
  minPurchase?: number; validFrom?: string; validTo?: string;
  usageLimit?: number; usedCount: number; active: boolean;
}

export interface User { id: string; name: string; role: Role; pin: string }
export interface Staff { id: string; name: string; active: boolean }
export interface DiningTable { id: string; name: string; area: string; seats: number }

export type BusinessType = 'cafe' | 'warung' | 'toko' | 'jasa' | 'custom';
export type ModuleName = 'tables' | 'orderTypes' | 'openBill' | 'kitchen' | 'options' | 'stock' | 'barcode' | 'weight' | 'kasbon' | 'members' | 'service' | 'staff';
export type Modules = Record<ModuleName, boolean>;
export type ItemNoun = 'Menu' | 'Produk' | 'Layanan';

export interface BusinessSettings { type: BusinessType; modules: Modules; itemNoun: ItemNoun }

export interface PrinterSettings {
  driver: 'browser' | 'bluetooth';
  paperWidth: 58 | 80;
  deviceId?: string; deviceName?: string;
  headerLines: string[]; footerLines: string[];
  showFields: Record<string, boolean>;
}

export interface AppSettings {
  id: 'app';
  setupDone: boolean;
  demo: boolean;
  business: BusinessSettings;
  store: { name: string; address: string; phone: string; logo?: Blob };
  tax: { name: string; rate: number; serviceName: string; serviceRate: number; taxOnService: boolean; rounding: 0 | 100 | 500 };
  bank: { bankName: string; accountNo: string; accountName: string };
  qris: { merchantName: string; image?: Blob; /** Text inside the QRIS image; when set, payment shows a QR with the amount filled in. */ payload?: string };
  loyalty: { spendPerPoint: number; pointValue: number; minRedeem: number };
  printer: PrinterSettings;
  quickNotes: string[];
  noteCategories: string[];
  compact: boolean;
}
