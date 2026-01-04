
export enum UserRole {
  ADMIN = 'ADMIN',
  EMPLOYEE = 'EMPLOYEE'
}

export interface User {
  id: string;
  name: string;
  username?: string; // For admin
  code?: string; // For employees
  password?: string; // For admin
  role: UserRole;
  shiftId?: string;
}

export interface Shift {
  id: string;
  name: string;
  startTime: string;
  endTime: string;
  employeeIds: string[];
}

export interface Product {
  id: string;
  code: string;
  name: string;
  purchasePrice: number;
  salePrice: number;
  quantity: number;
  supplier: string;
  lowStockThreshold: number;
}

export interface Supplier {
  id: string;
  name: string;
  phone: string;
  companyName: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  totalPurchases: number;
  lastPurchaseDate: string;
}

export interface CartItem extends Product {
  cartQuantity: number;
}

export interface InvoiceItem {
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  customerName: string;
  customerPhone: string;
  date: string;
  items: InvoiceItem[];
  subtotal: number;
  // Discount Fields
  discountType?: 'PERCENTAGE' | 'FIXED';
  discountValue?: number; // The input value (e.g. 10 for 10% or 10 EGP)
  discountAmount?: number; // The calculated amount subtracted
  
  taxAmount: number;
  total: number;
  
  // Payment Details
  paidAmount: number;
  changeAmount: number;

  employeeName: string;
  isRefunded?: boolean;
}

export interface StoreSettings {
  name: string;
  logo: string; // Base64 or URL
  taxNumber?: string;
  taxPercentage: number;
  currency: string;
}