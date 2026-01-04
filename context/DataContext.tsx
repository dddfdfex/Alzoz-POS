import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Product, Supplier, Customer, Invoice, User, Shift, StoreSettings, UserRole } from '../types';

interface DataContextType {
  products: Product[];
  suppliers: Supplier[];
  customers: Customer[];
  invoices: Invoice[];
  users: User[];
  shifts: Shift[];
  settings: StoreSettings;
  addProduct: (product: Product) => void;
  updateProduct: (product: Product) => void;
  deleteProduct: (id: string) => void;
  addSupplier: (supplier: Supplier) => void;
  addCustomer: (customer: Customer) => void;
  updateCustomer: (customer: Customer) => void;
  addInvoice: (invoice: Invoice) => void;
  refundInvoice: (id: string) => void;
  addUser: (user: User) => void;
  updateUser: (user: User) => void; // New function
  addShift: (shift: Shift) => void;
  updateSettings: (settings: StoreSettings) => void;
  refreshData: () => void;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

const INITIAL_SETTINGS: StoreSettings = {
  name: 'Alzoz Market',
  logo: '',
  taxPercentage: 14,
  currency: 'EGP',
  taxNumber: '123-456-789'
};

const INITIAL_ADMIN: User = {
  id: '1',
  name: 'System Admin',
  username: 'admin',
  password: '0000',
  role: UserRole.ADMIN
};

export const DataProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [users, setUsers] = useState<User[]>([INITIAL_ADMIN]);
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [settings, setSettings] = useState<StoreSettings>(INITIAL_SETTINGS);

  // Helper to persist data
  const save = (key: string, data: any) => {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch (error) {
      console.error("Error saving data", error);
    }
  };

  useEffect(() => {
    const load = (key: string, setter: any, def: any) => {
      try {
        const stored = localStorage.getItem(key);
        if (stored) setter(JSON.parse(stored));
        else setter(def);
      } catch (e) {
        console.error("Error loading data", e);
        setter(def);
      }
    };

    load('alzoz_products', setProducts, []);
    load('alzoz_suppliers', setSuppliers, []);
    load('alzoz_customers', setCustomers, []);
    load('alzoz_invoices', setInvoices, []);
    load('alzoz_users', setUsers, [INITIAL_ADMIN]);
    load('alzoz_shifts', setShifts, []);
    load('alzoz_settings', setSettings, INITIAL_SETTINGS);
  }, []);

  const addProduct = (p: Product) => {
    const updated = [...products, p];
    setProducts(updated);
    save('alzoz_products', updated);
  };

  const updateProduct = (p: Product) => {
    const updated = products.map(prod => prod.id === p.id ? p : prod);
    setProducts(updated);
    save('alzoz_products', updated);
  };

  const deleteProduct = (id: string) => {
    const updated = products.filter(p => p.id !== id);
    setProducts(updated);
    save('alzoz_products', updated);
  };

  const addSupplier = (s: Supplier) => {
    const updated = [...suppliers, s];
    setSuppliers(updated);
    save('alzoz_suppliers', updated);
  };

  const addCustomer = (c: Customer) => {
    const updated = [...customers, c];
    setCustomers(updated);
    save('alzoz_customers', updated);
  };

  const updateCustomer = (c: Customer) => {
    const updated = customers.map(cust => cust.id === c.id ? c : cust);
    setCustomers(updated);
    save('alzoz_customers', updated);
  };

  const addInvoice = (inv: Invoice) => {
    // 1. Save Invoice
    const updatedInvoices = [inv, ...invoices];
    setInvoices(updatedInvoices);
    save('alzoz_invoices', updatedInvoices);

    // 2. Update Stock
    const updatedProducts = products.map(p => {
      const item = inv.items.find(i => i.productId === p.id);
      if (item) {
        return { ...p, quantity: p.quantity - item.quantity };
      }
      return p;
    });
    setProducts(updatedProducts);
    save('alzoz_products', updatedProducts);

    // 3. Update Customer Stats
    const existingCustomer = customers.find(c => c.phone === inv.customerPhone);
    let updatedCustomers;
    if (existingCustomer) {
      updatedCustomers = customers.map(c => c.id === existingCustomer.id ? {
        ...c,
        totalPurchases: c.totalPurchases + inv.total,
        lastPurchaseDate: new Date().toISOString()
      } : c);
    } else {
      updatedCustomers = [...customers, {
        id: crypto.randomUUID(),
        name: inv.customerName,
        phone: inv.customerPhone,
        totalPurchases: inv.total,
        lastPurchaseDate: new Date().toISOString()
      }];
    }
    setCustomers(updatedCustomers);
    save('alzoz_customers', updatedCustomers);
  };

  const refundInvoice = (id: string) => {
    const inv = invoices.find(i => i.id === id);
    if (!inv || inv.isRefunded) return;

    // 1. Mark invoice as refunded
    const updatedInvoices = invoices.map(i => i.id === id ? { ...i, isRefunded: true } : i);
    setInvoices(updatedInvoices);
    save('alzoz_invoices', updatedInvoices);

    // 2. Restore Stock
    // Create a map for faster lookup of products in invoice
    const itemsToRefund = new Map();
    inv.items.forEach(item => {
        itemsToRefund.set(item.productId, item.quantity);
    });

    const updatedProducts = products.map(p => {
      const refundQty = itemsToRefund.get(p.id);
      if (refundQty) {
        return { ...p, quantity: p.quantity + refundQty };
      }
      return p;
    });
    
    setProducts(updatedProducts);
    save('alzoz_products', updatedProducts);
    
    // 3. Update Customer Stats
    const existingCustomer = customers.find(c => c.phone === inv.customerPhone);
    if(existingCustomer) {
        const updatedCustomers = customers.map(c => c.id === existingCustomer.id ? {
            ...c,
            totalPurchases: Math.max(0, c.totalPurchases - inv.total)
        } : c);
        setCustomers(updatedCustomers);
        save('alzoz_customers', updatedCustomers);
    }
  };

  const addUser = (u: User) => {
    const updated = [...users, u];
    setUsers(updated);
    save('alzoz_users', updated);
  };

  const updateUser = (u: User) => {
    const updated = users.map(user => user.id === u.id ? u : user);
    setUsers(updated);
    save('alzoz_users', updated);
  };

  const addShift = (s: Shift) => {
    const updated = [...shifts, s];
    setShifts(updated);
    save('alzoz_shifts', updated);
  };

  const updateSettings = (s: StoreSettings) => {
    setSettings(s);
    save('alzoz_settings', s);
  };
  
  const refreshData = () => {
      // Force update logic if needed
  }

  return (
    <DataContext.Provider value={{
      products, suppliers, customers, invoices, users, shifts, settings,
      addProduct, updateProduct, deleteProduct, addSupplier, addCustomer, updateCustomer,
      addInvoice, refundInvoice, addUser, updateUser, addShift, updateSettings, refreshData
    }}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) throw new Error('useData must be used within a DataProvider');
  return context;
};