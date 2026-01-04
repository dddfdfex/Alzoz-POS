import React, { useState, useRef, useEffect } from 'react';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { Product, CartItem, Invoice } from '../types';
import { Button, Input, Modal, Card } from '../components/UI';
import { Search, Trash2, ShoppingCart, Tag, AlertCircle, Calculator, Plus, Minus } from 'lucide-react';

const POS: React.FC = () => {
  const { products, addInvoice, customers, settings } = useData();
  const { currentUser } = useAuth();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  
  // Modals
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [qtyModalOpen, setQtyModalOpen] = useState(false);
  const [qtyInput, setQtyInput] = useState(1);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [lastInvoice, setLastInvoice] = useState<Invoice | null>(null);
  
  // Checkout Info
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [paidAmount, setPaidAmount] = useState<string>(''); // String to handle empty state

  // Discount State
  const [discountType, setDiscountType] = useState<'PERCENTAGE' | 'FIXED'>('FIXED');
  const [discountValue, setDiscountValue] = useState<number>(0);

  // Refs for auto-focus
  const searchInputRef = useRef<HTMLInputElement>(null);
  const qtyInputRef = useRef<HTMLInputElement>(null);
  const paidInputRef = useRef<HTMLInputElement>(null);

  // Focus on paid amount when checkout opens
  useEffect(() => {
    if (checkoutOpen && paidInputRef.current) {
        setTimeout(() => {
            paidInputRef.current?.focus();
        }, 100);
    }
  }, [checkoutOpen]);

  // Search logic
  const filteredProducts = searchTerm.trim() === '' ? [] : products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.code.toLowerCase().includes(searchTerm.toLowerCase())
  ).slice(0, 12);

  const handleProductSelect = (product: Product) => {
    const liveProduct = products.find(p => p.id === product.id) || product;

    if(liveProduct.quantity <= 0) {
        alert("تنبيه: الكمية نفذت من المخزن!");
        return;
    }
    
    setSelectedProduct(liveProduct);
    setQtyInput(1);
    setQtyModalOpen(true);
    
    setTimeout(() => {
        if(qtyInputRef.current) {
            qtyInputRef.current.focus();
            qtyInputRef.current.select();
        }
    }, 100);
  };

  const updateCartQuantity = (productId: string, delta: number) => {
      setCart(prevCart => {
          return prevCart.map(item => {
              if (item.id === productId) {
                  const liveProduct = products.find(p => p.id === productId);
                  const maxStock = liveProduct?.quantity || 0;
                  const newQty = item.cartQuantity + delta;

                  if (newQty > maxStock) {
                      alert(`الحد الأقصى للمخزون هو ${maxStock}`);
                      return item;
                  }
                  if (newQty < 1) return item; // Don't go below 1 here, use delete button
                  
                  return { ...item, cartQuantity: newQty };
              }
              return item;
          });
      });
  };

  const addToCart = (e?: React.FormEvent) => {
    if(e) e.preventDefault();
    
    const liveProduct = products.find(p => p.id === selectedProduct?.id);

    if (liveProduct && selectedProduct) {
      if (qtyInput > liveProduct.quantity) {
        alert(`الكمية غير متوفرة! المتاح فقط: ${liveProduct.quantity}`);
        return;
      }
      if (qtyInput <= 0) {
        alert('الكمية يجب أن تكون 1 على الأقل');
        return;
      }
      
      const existing = cart.find(item => item.id === liveProduct.id);
      if (existing) {
         if (existing.cartQuantity + qtyInput > liveProduct.quantity) {
            alert(`لا يمكن إضافة الكمية. إجمالي المطلوب يتجاوز المتاح (${liveProduct.quantity})`);
            return;
         }
        setCart(cart.map(item => item.id === liveProduct.id ? { ...item, cartQuantity: item.cartQuantity + qtyInput } : item));
      } else {
        setCart([...cart, { ...liveProduct, cartQuantity: qtyInput }]);
      }
      setQtyModalOpen(false);
      setSearchTerm('');
      setSelectedProduct(null);
      setTimeout(() => searchInputRef.current?.focus(), 100);
    }
  };

  const removeFromCart = (id: string) => {
    setCart(cart.filter(item => item.id !== id));
  };

  // Calculate Totals including Discount
  const calculateTotal = () => {
    const subtotal = cart.reduce((acc, item) => acc + (item.salePrice * item.cartQuantity), 0);
    
    let discountAmount = 0;
    if (discountType === 'PERCENTAGE') {
        discountAmount = subtotal * (discountValue / 100);
    } else {
        discountAmount = discountValue;
    }

    // Ensure discount doesn't exceed subtotal
    if (discountAmount > subtotal) discountAmount = subtotal;
    if (discountAmount < 0) discountAmount = 0;

    const taxableAmount = subtotal - discountAmount;
    const tax = taxableAmount * (settings.taxPercentage / 100);
    
    return { 
        subtotal, 
        discountAmount,
        taxableAmount,
        tax, 
        total: taxableAmount + tax 
    };
  };

  const handleCustomerSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setCustomerPhone(val);
    const existing = customers.find(c => c.phone === val);
    if (existing) {
      setCustomerName(existing.name);
    }
  };

  const totals = calculateTotal();
  const paid = parseFloat(paidAmount) || 0;
  const change = paid - totals.total;
  const canCheckout = paid >= totals.total && customerName && customerPhone;

  const handleCheckout = () => {
    if (!canCheckout) return;
    
    const invoice: Invoice = {
      id: crypto.randomUUID(),
      // Serial format can be customized. Using Timestamp for uniqueness in this setup.
      invoiceNumber: `INV-${Date.now().toString().slice(-6)}`,
      customerName,
      customerPhone,
      date: new Date().toISOString(),
      items: cart.map(item => ({
        productId: item.id,
        productName: item.name,
        quantity: item.cartQuantity,
        unitPrice: item.salePrice,
        total: item.salePrice * item.cartQuantity
      })),
      subtotal: totals.subtotal,
      discountType: discountValue > 0 ? discountType : undefined,
      discountValue: discountValue > 0 ? discountValue : undefined,
      discountAmount: totals.discountAmount,
      taxAmount: totals.tax,
      total: totals.total,
      paidAmount: paid,
      changeAmount: change,
      employeeName: currentUser?.name || 'Unknown'
    };

    addInvoice(invoice);
    setLastInvoice(invoice);
    setCheckoutOpen(false);
    setCart([]);
    setCustomerName('');
    setCustomerPhone('');
    setDiscountValue(0);
    setPaidAmount('');
    
    setTimeout(() => {
        window.print();
    }, 500);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full items-start">
      {/* Left: Product Search */}
      <div className="lg:col-span-2 space-y-4">
        <Card className="min-h-[600px] flex flex-col border-0 shadow-lg" title="المنتجات">
            <div className="mb-6 relative z-10">
                <Search className="absolute right-4 top-4 text-gray-500" size={24} />
                <Input 
                    ref={searchInputRef}
                    placeholder="ابحث باسم المنتج أو الكود (Scan Barcode)..." 
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                    className="pr-12 text-xl py-4 font-black shadow-sm border-2 border-gray-600 focus:border-green-500 text-white bg-gray-700 placeholder-gray-400"
                    autoFocus
                />
            </div>
            
            <div className="flex-1 bg-gray-900 rounded-xl p-4 overflow-y-auto max-h-[60vh] border border-gray-700">
                {filteredProducts.length > 0 ? (
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                        {filteredProducts.map(p => (
                            <div 
                                key={p.id} 
                                onClick={() => handleProductSelect(p)}
                                className={`
                                    relative bg-gray-800 border-2 rounded-xl p-4 cursor-pointer transition-all duration-200 group
                                    ${p.quantity > 0 ? 'hover:border-green-500 hover:shadow-xl hover:-translate-y-1 border-gray-700' : 'opacity-60 cursor-not-allowed border-gray-700'}
                                `}
                            >
                                <div className="flex justify-between items-start mb-2">
                                    <Tag className="text-gray-500 group-hover:text-green-500" size={16} />
                                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${p.quantity <= p.lowStockThreshold ? 'bg-red-900/50 text-red-400' : 'bg-gray-700 text-gray-300'}`}>
                                        {p.quantity} متبقي
                                    </span>
                                </div>
                                <h3 className="font-black text-gray-100 text-lg mb-1 leading-tight">{p.name}</h3>
                                <p className="text-xs text-gray-500 font-bold font-mono mb-3">{p.code}</p>
                                <div className="flex justify-end items-center mt-auto border-t border-gray-700 pt-2">
                                    <span className="font-black text-green-400 text-xl">{p.salePrice} <small className="text-xs text-gray-500 font-bold">{settings.currency}</small></span>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : searchTerm ? (
                    <div className="text-center py-20 text-gray-500 flex flex-col items-center">
                        <AlertCircle size={48} className="mb-4 opacity-50" />
                        <p className="text-lg font-bold">لا توجد منتجات مطابقة للبحث</p>
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center h-full text-gray-600 gap-6 py-20">
                        <div className="bg-gray-800 p-8 rounded-full shadow-sm border border-gray-700">
                            <ShoppingCart size={64} className="text-gray-500" />
                        </div>
                        <p className="text-2xl font-bold text-gray-500">امسح الكود أو ابحث لإضافة منتجات</p>
                    </div>
                )}
            </div>
        </Card>
      </div>

      {/* Right: Cart */}
      <div className="lg:col-span-1 h-full flex flex-col">
        <Card className="h-full flex flex-col border-0 shadow-xl relative overflow-hidden bg-gray-800 ring-1 ring-gray-700 p-0">
            {/* Header */}
            <div className="bg-gradient-to-r from-green-800 to-green-700 p-5 text-white shadow-md">
                <div className="flex justify-between items-center">
                    <h2 className="text-xl font-bold flex items-center gap-2">
                        <ShoppingCart /> سلة المشتريات
                    </h2>
                    <div className="bg-white/10 px-3 py-1 rounded-lg text-sm font-mono font-bold backdrop-blur-sm">
                        {cart.reduce((a, b) => a + b.cartQuantity, 0)} Items
                    </div>
                </div>
            </div>

            {/* Cart Items */}
            <div className="flex-1 overflow-y-auto space-y-2 p-4 bg-gray-900">
                {cart.length === 0 ? (
                    <div className="text-center py-10 text-gray-500 flex flex-col items-center justify-center h-full">
                        <ShoppingCart size={48} className="mb-2 opacity-30" />
                        <p className="font-bold">السلة فارغة</p>
                    </div>
                ) : (
                    cart.map((item) => (
                        <div key={item.id} className="flex justify-between items-center p-3 bg-gray-800 border border-gray-700 rounded-xl shadow-sm hover:border-gray-600 transition-all">
                            <div className="flex-1 min-w-0">
                                <div className="font-black text-gray-200 text-sm truncate">{item.name}</div>
                                <div className="text-xs text-gray-500 font-bold mt-1">
                                    {item.salePrice.toFixed(2)} {settings.currency}
                                </div>
                            </div>
                            
                            {/* Quantity Controls */}
                            <div className="flex items-center gap-3 mx-2 bg-gray-700 rounded-lg p-1">
                                <button 
                                    onClick={() => updateCartQuantity(item.id, 1)}
                                    className="w-7 h-7 flex items-center justify-center bg-gray-600 rounded-md shadow-sm text-green-400 hover:bg-gray-500 active:scale-95 transition-all"
                                >
                                    <Plus size={14} strokeWidth={3} />
                                </button>
                                <span className="font-bold text-gray-200 w-6 text-center">{item.cartQuantity}</span>
                                <button 
                                    onClick={() => updateCartQuantity(item.id, -1)}
                                    className="w-7 h-7 flex items-center justify-center bg-gray-600 rounded-md shadow-sm text-red-400 hover:bg-gray-500 active:scale-95 transition-all"
                                    disabled={item.cartQuantity <= 1}
                                >
                                    <Minus size={14} strokeWidth={3} />
                                </button>
                            </div>

                            <div className="flex items-center gap-3 pl-1">
                                <span className="font-black text-gray-100 text-base min-w-[60px] text-left">{(item.cartQuantity * item.salePrice).toFixed(2)}</span>
                                <button onClick={() => removeFromCart(item.id)} className="text-gray-500 hover:text-red-500 hover:bg-red-900/20 p-1.5 rounded-lg transition-colors">
                                    <Trash2 size={18} />
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Summary Section - Dark Theme */}
            <div className="bg-gray-800 p-5 border-t-2 border-gray-700 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.2)] z-10">
                 {/* Discount Section */}
                <div className="mb-3 flex items-center gap-2">
                    <label className="text-xs font-bold text-gray-400 whitespace-nowrap">خصم إضافي:</label>
                    <div className="flex flex-1 gap-2 items-center">
                        <div className="flex border border-gray-600 rounded-lg overflow-hidden shrink-0">
                            <button 
                                className={`px-2 py-1 text-xs font-bold transition-all ${discountType === 'FIXED' ? 'bg-green-600 text-white' : 'bg-gray-700 text-gray-400'}`}
                                onClick={() => setDiscountType('FIXED')}
                            >
                                {settings.currency}
                            </button>
                            <button 
                                className={`px-2 py-1 text-xs font-bold transition-all ${discountType === 'PERCENTAGE' ? 'bg-green-600 text-white' : 'bg-gray-700 text-gray-400'}`}
                                onClick={() => setDiscountType('PERCENTAGE')}
                            >
                                %
                            </button>
                        </div>
                        <input 
                            type="number"
                            min="0"
                            placeholder="0"
                            value={discountValue === 0 ? '' : discountValue}
                            onChange={(e) => setDiscountValue(Number(e.target.value))}
                            className="w-full px-3 py-1.5 border border-gray-600 rounded-lg text-sm font-bold bg-gray-700 text-white focus:bg-gray-600 focus:ring-2 focus:ring-green-500 outline-none transition-all"
                        />
                    </div>
                </div>

                <div className="space-y-1 mb-3 text-sm">
                    <div className="flex justify-between text-gray-400 font-bold">
                        <span>المجموع الفرعي</span>
                        <span>{totals.subtotal.toFixed(2)}</span>
                    </div>
                    {totals.discountAmount > 0 && (
                        <div className="flex justify-between text-red-400 font-bold">
                            <span>الخصم</span>
                            <span>-{totals.discountAmount.toFixed(2)}</span>
                        </div>
                    )}
                    <div className="flex justify-between text-gray-400 font-bold">
                        <span>الضريبة ({settings.taxPercentage}%)</span>
                        <span>{totals.tax.toFixed(2)}</span>
                    </div>
                </div>

                <div className="flex justify-between items-center bg-gray-900/50 p-3 rounded-xl border border-gray-700 mb-3">
                    <span className="text-lg font-bold text-gray-300">الإجمالي النهائي</span>
                    <span className="text-2xl font-black text-green-400">{totals.total.toFixed(2)} <span className="text-sm text-gray-500">{settings.currency}</span></span>
                </div>
                
                <Button 
                    variant="primary"
                    className="w-full py-4 text-xl shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all font-black rounded-xl" 
                    onClick={() => {
                        setPaidAmount(''); 
                        setCheckoutOpen(true);
                    }}
                    disabled={cart.length === 0}
                >
                    دفع وإصدار الفاتورة
                </Button>
            </div>
        </Card>
      </div>

      {/* Quantity Modal */}
      <Modal isOpen={qtyModalOpen} onClose={() => setQtyModalOpen(false)} title="تحديد الكمية">
        <form onSubmit={addToCart} className="flex flex-col gap-6">
            <div className="text-center">
                <p className="text-gray-400 font-bold mb-1">المنتج المحدد</p>
                <p className="text-2xl font-black text-white">{selectedProduct?.name}</p>
                <p className="text-sm text-green-400 font-bold mt-1">المتوفر: {products.find(p=>p.id === selectedProduct?.id)?.quantity}</p>
            </div>
            
            <Input 
                ref={qtyInputRef}
                type="number" 
                min="1" 
                max={products.find(p=>p.id === selectedProduct?.id)?.quantity}
                value={qtyInput}
                onChange={e => setQtyInput(parseInt(e.target.value) || 0)}
                className="text-center text-5xl font-black h-24 tracking-widest text-green-400 bg-gray-900 border-gray-600"
            />
            
            <div className="flex gap-3 justify-end mt-4">
                <Button type="button" variant="secondary" onClick={() => setQtyModalOpen(false)} className="flex-1 font-bold">إلغاء</Button>
                <Button type="submit" className="flex-[2] text-lg">تأكيد وإضافة</Button>
            </div>
        </form>
      </Modal>

      {/* Checkout Modal */}
      <Modal isOpen={checkoutOpen} onClose={() => setCheckoutOpen(false)} title="إتمام عملية البيع">
        <div className="flex flex-col gap-6">
            <div className="bg-gray-900 p-4 rounded-xl text-center border-2 border-green-900/50">
                <p className="text-sm text-green-400 font-bold uppercase tracking-wider mb-2">إجمالي الفاتورة</p>
                <p className="text-4xl font-black text-green-500">{totals.total.toFixed(2)} <span className="text-lg text-green-700">{settings.currency}</span></p>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                     <label className="text-sm font-bold text-gray-300 mb-2 block">المبلغ المدفوع</label>
                     <div className="relative">
                         <Calculator className="absolute right-4 top-4 text-gray-500" />
                         <input 
                            ref={paidInputRef}
                            type="number"
                            step="0.01"
                            value={paidAmount}
                            onChange={e => setPaidAmount(e.target.value)}
                            placeholder="أدخل المبلغ..."
                            className="w-full text-3xl font-black text-center h-16 border-2 border-gray-600 bg-gray-800 text-white rounded-xl focus:border-green-500 focus:ring-4 focus:ring-green-500/20 outline-none pr-10"
                         />
                     </div>
                </div>
            </div>

            {paid > 0 && (
                <div className={`p-4 rounded-xl text-center border-2 ${change >= 0 ? 'bg-blue-900/20 border-blue-800 text-blue-200' : 'bg-red-900/20 border-red-800 text-red-200'}`}>
                    <p className="text-sm font-bold uppercase tracking-wider mb-1">
                        {change >= 0 ? 'الباقي للعميل' : 'المبلغ المتبقي للتحصيل'}
                    </p>
                    <p className="text-3xl font-black">
                        {Math.abs(change).toFixed(2)} {settings.currency}
                    </p>
                </div>
            )}
            
            <div className="space-y-4 border-t border-gray-700 pt-4">
                <Input 
                    label="رقم هاتف العميل *"
                    placeholder="01xxxxxxxxx"
                    value={customerPhone}
                    onChange={handleCustomerSearch}
                    className="text-xl font-bold h-12"
                />
                <Input 
                    label="اسم العميل *"
                    placeholder="الاسم الثلاثي"
                    value={customerName}
                    onChange={e => setCustomerName(e.target.value)}
                    className="text-xl font-bold h-12"
                />
            </div>
            
            <div className="flex gap-3 justify-end mt-4 pt-4 border-t border-gray-700">
                <Button variant="secondary" onClick={() => setCheckoutOpen(false)} className="flex-1 font-bold">إلغاء</Button>
                <Button 
                    onClick={handleCheckout} 
                    disabled={!canCheckout}
                    className="flex-[2] py-4 text-xl shadow-lg shadow-green-900 disabled:bg-gray-600 disabled:shadow-none"
                >
                    تأكيد وطباعة الفاتورة
                </Button>
            </div>
        </div>
      </Modal>

      {/* Professional Receipt Print Template - MUST REMAIN BLACK ON WHITE */}
      {lastInvoice && (
        <div className="print-only fixed inset-0 bg-white z-[9999] p-0 text-black font-sans leading-tight">
            <div className="w-[80mm] mx-auto pt-1 pb-4 px-1">
                {/* Header */}
                <div className="text-center mb-2">
                    {settings.logo ? (
                        <div className="flex justify-center mb-1">
                            <img src={settings.logo} alt="Logo" className="h-16 object-contain grayscale" />
                        </div>
                    ) : (
                        <h1 className="text-2xl font-black uppercase tracking-wide border-2 border-black inline-block px-2 mb-1">{settings.name}</h1>
                    )}
                    <p className="text-[10px] font-bold mt-1">S.A.L.E.S R.E.C.E.I.P.T</p>
                    <p className="text-[10px] font-bold">{new Date(lastInvoice.date).toLocaleDateString('en-GB')} {new Date(lastInvoice.date).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}</p>
                </div>

                <div className="border-b-2 border-black mb-1 border-dashed"></div>

                <div className="mb-2 text-[11px] font-bold">
                    <div className="flex justify-between">
                        <span>Invoice No:</span>
                        <span className="font-mono">{lastInvoice.invoiceNumber}</span>
                    </div>
                    <div className="flex justify-between">
                        <span>Cashier:</span>
                        <span>{lastInvoice.employeeName}</span>
                    </div>
                    <div className="flex justify-between">
                        <span>Customer:</span>
                        <span>{lastInvoice.customerName}</span>
                    </div>
                    <div className="flex justify-between">
                        <span>Tax ID:</span>
                        <span>{settings.taxNumber}</span>
                    </div>
                </div>

                <div className="border-b-2 border-black mb-1"></div>

                {/* Items Table - Very Compact */}
                <table className="w-full text-[11px] mb-2 border-collapse font-bold table-fixed">
                    <thead>
                        <tr className="border-b border-black">
                            <th className="text-left w-[45%] py-1">Item</th>
                            <th className="text-center w-[15%] py-1">Qty</th>
                            <th className="text-center w-[20%] py-1">Price</th>
                            <th className="text-right w-[20%] py-1">Total</th>
                        </tr>
                    </thead>
                    <tbody>
                        {lastInvoice.items.map((item, idx) => (
                            <tr key={idx}>
                                <td className="py-1 pr-1 truncate text-left">{item.productName}</td>
                                <td className="text-center py-1 font-mono">{item.quantity}</td>
                                <td className="text-center py-1 font-mono">{item.unitPrice}</td>
                                <td className="text-right py-1 font-mono">{item.total.toFixed(2)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                <div className="border-b-2 border-black border-dashed mb-1"></div>

                {/* Totals - Aligned Right */}
                <div className="flex flex-col items-end space-y-0.5 font-bold text-[11px]">
                    <div className="flex justify-between w-full">
                        <span>Subtotal:</span>
                        <span className="font-mono">{lastInvoice.subtotal.toFixed(2)}</span>
                    </div>
                    
                    {lastInvoice.discountAmount && lastInvoice.discountAmount > 0 && (
                        <div className="flex justify-between w-full">
                            <span>Discount:</span>
                            <span className="font-mono">-{lastInvoice.discountAmount.toFixed(2)}</span>
                        </div>
                    )}

                    <div className="flex justify-between w-full">
                        <span>Tax ({settings.taxPercentage}%):</span>
                        <span className="font-mono">{lastInvoice.taxAmount.toFixed(2)}</span>
                    </div>
                </div>

                <div className="border-b-2 border-black my-1"></div>

                <div className="flex justify-between items-center text-lg font-black my-1">
                    <span>TOTAL:</span>
                    <span className="font-mono">{lastInvoice.total.toFixed(2)} {settings.currency}</span>
                </div>

                <div className="border-b-2 border-black border-dashed my-1"></div>
                
                {/* Payment Info */}
                <div className="text-[11px] font-bold">
                     <div className="flex justify-between">
                        <span>CASH PAID:</span>
                        <span className="font-mono">{lastInvoice.paidAmount.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                        <span>CHANGE:</span>
                        <span className="font-mono">{lastInvoice.changeAmount.toFixed(2)}</span>
                    </div>
                </div>

                {/* Footer */}
                <div className="mt-4 text-center">
                    <p className="text-[10px] font-bold uppercase mb-2">*** Thank You For Visiting ***</p>
                    <div className="flex justify-center">
                        {/* Fake Barcode */}
                        <div className="h-8 w-48 bg-black"></div> 
                    </div>
                    <p className="text-[8px] font-mono mt-1">{lastInvoice.invoiceNumber}</p>
                    
                    <div className="text-[8px] font-bold text-gray-600 mt-2 border-t border-gray-400 pt-1">
                        System by Alzoz OS
                    </div>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};

export default POS;