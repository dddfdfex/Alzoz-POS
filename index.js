// --- State Management ---
const db = {
    products: [],
    invoices: [],
    customers: [],
    users: [
        { id: '1', name: 'System Admin', username: 'admin', password: '0000', role: 'ADMIN' }
    ],
    settings: {
        name: 'Alzoz Market',
        taxPercentage: 14,
        currency: 'EGP',
        taxNumber: '123-456-789',
        logo: ''
    }
};

let currentUser = null;
let cart = [];
let isVirtualKeyboardOpen = false;

// --- Initialization ---
document.addEventListener('DOMContentLoaded', () => {
    loadData();
    renderLogin();
    setupEventListeners();
    setupKeyboard();
});

// --- Data Persistence ---
function loadData() {
    const load = (key, def) => {
        try {
            const item = localStorage.getItem(key);
            return item ? JSON.parse(item) : def;
        } catch { return def; }
    };
    db.products = load('alzoz_products', []);
    db.invoices = load('alzoz_invoices', []);
    db.customers = load('alzoz_customers', []);
    db.settings = load('alzoz_settings', db.settings);
    
    // Merge default admin if not exists logic omitted for simplicity, assume default
}

function saveData(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

// --- Navigation & UI ---
function navTo(pageId) {
    // Hide all pages
    document.querySelectorAll('.page-section').forEach(el => el.classList.add('hidden'));
    // Show target
    document.getElementById(`page-${pageId}`).classList.remove('hidden');
    
    // Refresh Logic based on page
    if (pageId === 'pos') renderPOS();
    if (pageId === 'dashboard') renderDashboard();
    if (pageId === 'products') renderProducts();
    if (pageId === 'invoices') renderInvoices();
    if (pageId === 'customers') renderCustomers();
    if (pageId === 'settings') renderSettings();
}

function logout() {
    currentUser = null;
    cart = [];
    document.getElementById('app-layout').classList.add('hidden');
    document.getElementById('login-screen').classList.remove('hidden');
}

// --- Login Logic ---
function renderLogin() {
    const tabEmp = document.getElementById('tab-employee');
    const tabAdmin = document.getElementById('tab-admin');
    const formEmp = document.getElementById('form-employee');
    const formAdmin = document.getElementById('form-admin');

    tabEmp.onclick = () => {
        tabEmp.className = "flex-1 pb-3 text-sm font-bold text-green-500 border-b-2 border-green-500 transition-colors";
        tabAdmin.className = "flex-1 pb-3 text-sm font-bold text-gray-500 hover:text-gray-300 transition-colors";
        formEmp.classList.remove('hidden');
        formAdmin.classList.add('hidden');
    };

    tabAdmin.onclick = () => {
        tabAdmin.className = "flex-1 pb-3 text-sm font-bold text-green-500 border-b-2 border-green-500 transition-colors";
        tabEmp.className = "flex-1 pb-3 text-sm font-bold text-gray-500 hover:text-gray-300 transition-colors";
        formAdmin.classList.remove('hidden');
        formEmp.classList.add('hidden');
    };
}

function login(user) {
    currentUser = user;
    document.getElementById('login-screen').classList.add('hidden');
    document.getElementById('app-layout').classList.remove('hidden');
    document.getElementById('login-code').value = '';
    
    // Setup Sidebar based on role
    document.getElementById('user-name-display').innerText = user.name;
    document.getElementById('user-role-display').innerText = user.role === 'ADMIN' ? 'مدير النظام' : 'كاشير';
    document.getElementById('user-avatar').innerText = user.name[0];
    document.getElementById('store-name-display').innerText = db.settings.name;

    const adminLinks = document.getElementById('admin-links');
    if (user.role === 'ADMIN') {
        adminLinks.classList.remove('hidden');
        navTo('dashboard');
    } else {
        adminLinks.classList.add('hidden');
        navTo('pos');
    }
}

// --- POS Logic ---
function renderPOS() {
    const container = document.getElementById('pos-products-grid');
    const searchTerm = document.getElementById('pos-search').value.toLowerCase();
    
    container.innerHTML = '';
    
    const filtered = db.products.filter(p => 
        p.name.toLowerCase().includes(searchTerm) || 
        p.code.toLowerCase().includes(searchTerm)
    );

    if(filtered.length === 0) {
        container.innerHTML = `<div class="col-span-full text-center text-gray-500 py-10 font-bold">لا توجد منتجات</div>`;
        return;
    }

    filtered.forEach(p => {
        const isLow = p.quantity <= p.lowStockThreshold;
        const div = document.createElement('div');
        div.className = `relative bg-gray-700 border-2 ${isLow ? 'border-red-900/50' : 'border-gray-600'} rounded-xl p-4 cursor-pointer hover:border-green-500 hover:-translate-y-1 transition-all`;
        if (p.quantity <= 0) div.classList.add('opacity-50', 'cursor-not-allowed');
        
        div.innerHTML = `
            <div class="flex justify-between items-start mb-2">
                <span class="text-[10px] font-bold px-2 py-0.5 rounded-full ${isLow ? 'bg-red-900 text-red-400' : 'bg-gray-600 text-gray-300'}">${p.quantity} متبقي</span>
            </div>
            <h3 class="font-black text-white text-lg mb-1 leading-tight">${p.name}</h3>
            <p class="text-xs text-gray-400 font-bold font-mono mb-3">${p.code}</p>
            <div class="flex justify-end items-center mt-auto border-t border-gray-600 pt-2">
                <span class="font-black text-green-400 text-xl">${p.salePrice} <small class="text-xs text-gray-500 font-bold">${db.settings.currency}</small></span>
            </div>
        `;
        div.onclick = () => addToCart(p);
        container.appendChild(div);
    });
}

function addToCart(product) {
    if (product.quantity <= 0) return alert('نفذت الكمية');
    
    const existing = cart.find(i => i.id === product.id);
    if (existing) {
        if (existing.qty + 1 > product.quantity) return alert('الكمية المطلوبة غير متوفرة');
        existing.qty++;
    } else {
        cart.push({ ...product, qty: 1 });
    }
    renderCart();
}

function renderCart() {
    const container = document.getElementById('cart-items');
    container.innerHTML = '';
    
    let subtotal = 0;
    cart.forEach(item => {
        subtotal += item.salePrice * item.qty;
        const div = document.createElement('div');
        div.className = "flex justify-between items-center p-3 bg-gray-800 border border-gray-700 rounded-xl";
        div.innerHTML = `
            <div class="flex-1 min-w-0">
                <div class="font-black text-gray-200 text-sm truncate">${item.name}</div>
                <div class="text-xs text-gray-500 font-bold mt-1">${item.salePrice.toFixed(2)}</div>
            </div>
            <div class="flex items-center gap-2 mx-2 bg-gray-700 rounded-lg p-1">
                <button onclick="updateCart('${item.id}', 1)" class="w-6 h-6 flex items-center justify-center bg-gray-600 rounded text-green-400 font-bold hover:bg-gray-500">+</button>
                <span class="font-bold text-gray-200 w-5 text-center text-sm">${item.qty}</span>
                <button onclick="updateCart('${item.id}', -1)" class="w-6 h-6 flex items-center justify-center bg-gray-600 rounded text-red-400 font-bold hover:bg-gray-500">-</button>
            </div>
            <div class="flex items-center gap-2 pl-1">
                <span class="font-black text-gray-100 text-sm w-12 text-left">${(item.salePrice * item.qty).toFixed(2)}</span>
                <button onclick="removeFromCart('${item.id}')" class="text-gray-500 hover:text-red-500"><i data-lucide="trash-2" width="16"></i></button>
            </div>
        `;
        container.appendChild(div);
    });
    
    lucide.createIcons();
    updateTotals(subtotal);
}

function updateCart(id, delta) {
    const item = cart.find(i => i.id === id);
    if (!item) return;
    
    const product = db.products.find(p => p.id === id);
    const newQty = item.qty + delta;
    
    if (newQty > product.quantity) return alert('الحد الأقصى للمخزون');
    if (newQty < 1) return;
    
    item.qty = newQty;
    renderCart();
}

function removeFromCart(id) {
    cart = cart.filter(i => i.id !== id);
    renderCart();
}

function updateTotals(subtotal) {
    const discType = document.getElementById('discount-type').value;
    const discVal = parseFloat(document.getElementById('discount-value').value) || 0;
    
    let discount = 0;
    if (discType === 'PERCENTAGE') discount = subtotal * (discVal / 100);
    else discount = discVal;
    
    if (discount > subtotal) discount = subtotal;
    
    const taxable = subtotal - discount;
    const tax = taxable * (db.settings.taxPercentage / 100);
    const total = taxable + tax;
    
    document.getElementById('summary-subtotal').innerText = subtotal.toFixed(2);
    document.getElementById('summary-tax').innerText = tax.toFixed(2);
    document.getElementById('summary-total').innerText = total.toFixed(2);
    document.getElementById('tax-rate-display').innerText = db.settings.taxPercentage;
    document.getElementById('cart-count').innerText = cart.reduce((a, b) => a + b.qty, 0) + ' Items';
    
    document.getElementById('btn-checkout').disabled = cart.length === 0;

    return { subtotal, discount, tax, total };
}

// --- Checkout & Printing ---
function openCheckoutModal() {
    const totals = updateTotals(cart.reduce((a,b)=>a+(b.salePrice*b.qty),0));
    document.getElementById('checkout-total-display').innerText = totals.total.toFixed(2);
    document.getElementById('modal-backdrop').classList.remove('hidden');
    document.getElementById('modal-checkout').classList.remove('hidden');
    document.getElementById('checkout-paid').value = '';
    document.getElementById('checkout-change-box').classList.add('hidden');
    document.getElementById('checkout-paid').focus();
}

function processPayment() {
    const totals = updateTotals(cart.reduce((a,b)=>a+(b.salePrice*b.qty),0));
    const paid = parseFloat(document.getElementById('checkout-paid').value) || 0;
    
    if (paid < totals.total) return alert('المبلغ المدفوع غير كافي');

    const invoice = {
        id: crypto.randomUUID(),
        invoiceNumber: 'INV-' + Date.now().toString().slice(-6),
        date: new Date().toISOString(),
        customerName: document.getElementById('checkout-name').value || 'عميل نقدي',
        customerPhone: document.getElementById('checkout-phone').value || '-',
        items: cart.map(i => ({ productId: i.id, name: i.name, qty: i.qty, price: i.salePrice, total: i.qty * i.salePrice })),
        subtotal: totals.subtotal,
        discount: totals.discount,
        tax: totals.tax,
        total: totals.total,
        paid: paid,
        change: paid - totals.total,
        employee: currentUser.name,
        isRefunded: false
    };

    // Update DB
    db.invoices.unshift(invoice);
    saveData('alzoz_invoices', db.invoices);

    // Update Stock
    db.products = db.products.map(p => {
        const item = cart.find(c => c.id === p.id);
        if (item) return { ...p, quantity: p.quantity - item.qty };
        return p;
    });
    saveData('alzoz_products', db.products);

    // Update Customer
    if (invoice.customerPhone !== '-') {
        const existing = db.customers.find(c => c.phone === invoice.customerPhone);
        if (existing) {
            existing.totalPurchases += invoice.total;
            existing.lastPurchaseDate = invoice.date;
        } else {
            db.customers.push({
                id: crypto.randomUUID(),
                name: invoice.customerName,
                phone: invoice.customerPhone,
                totalPurchases: invoice.total,
                lastPurchaseDate: invoice.date
            });
        }
        saveData('alzoz_customers', db.customers);
    }

    printInvoice(invoice);
    
    cart = [];
    closeModal('modal-checkout');
    renderPOS();
    renderCart();
}

function printInvoice(inv) {
    const printArea = document.getElementById('print-area');
    printArea.innerHTML = `
        <div class="receipt-container">
            <div class="receipt-center">
                <div class="receipt-bold" style="font-size:16px; text-transform:uppercase; margin-bottom:5px;">${db.settings.name}</div>
                <div>Tax ID: ${db.settings.taxNumber}</div>
                <div>${new Date(inv.date).toLocaleString()}</div>
                <div class="receipt-divider"></div>
            </div>
            
            <div style="margin-bottom:5px;">
                <div>Inv: <span class="receipt-mono">${inv.invoiceNumber}</span></div>
                <div>Cashier: ${inv.employee}</div>
                <div>Customer: ${inv.customerName}</div>
            </div>

            <div class="receipt-divider-solid"></div>
            
            <table class="receipt-table">
                <thead>
                    <tr><th style="text-align:left;">Item</th><th>Qty</th><th>Price</th><th style="text-align:right;">Total</th></tr>
                </thead>
                <tbody>
                    ${inv.items.map(i => `
                        <tr>
                            <td style="text-align:left;">${i.name}</td>
                            <td style="text-align:center;">${i.qty}</td>
                            <td style="text-align:center;">${i.price}</td>
                            <td style="text-align:right;">${i.total.toFixed(2)}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>

            <div class="receipt-divider-solid"></div>
            
            <div class="receipt-right">
                <div>Subtotal: <span class="receipt-mono">${inv.subtotal.toFixed(2)}</span></div>
                ${inv.discount > 0 ? `<div>Discount: <span class="receipt-mono">-${inv.discount.toFixed(2)}</span></div>` : ''}
                <div>Tax: <span class="receipt-mono">${inv.tax.toFixed(2)}</span></div>
                <div style="font-size:14px; margin-top:5px;">TOTAL: <span class="receipt-bold receipt-mono">${inv.total.toFixed(2)}</span></div>
            </div>

             <div class="receipt-divider"></div>
             
             <div class="receipt-right">
                <div>PAID: <span class="receipt-mono">${inv.paid.toFixed(2)}</span></div>
                <div>CHANGE: <span class="receipt-mono">${inv.change.toFixed(2)}</span></div>
             </div>

             <div class="receipt-center" style="margin-top:10px;">
                <div class="receipt-bold">*** THANK YOU ***</div>
                <div style="font-size:9px; margin-top:5px;">System by Alzoz OS</div>
             </div>
        </div>
    `;
    window.print();
}

// --- Dashboard Logic ---
function renderDashboard() {
    const sales = db.invoices.filter(i => !i.isRefunded).reduce((a,b) => a+b.total, 0);
    const count = db.invoices.filter(i => !i.isRefunded).length;
    const stock = db.products.filter(p => p.quantity <= p.lowStockThreshold).length;

    document.getElementById('stat-sales').innerText = sales.toFixed(2);
    document.getElementById('stat-invoices').innerText = count;
    document.getElementById('stat-customers').innerText = db.customers.length;
    document.getElementById('stat-stock').innerText = stock;

    const tbody = document.getElementById('dashboard-recent-sales');
    tbody.innerHTML = db.invoices.slice(0, 5).map(inv => `
        <tr class="border-b border-gray-700">
            <td class="p-3 text-white">${inv.invoiceNumber}</td>
            <td class="p-3 text-green-400 font-bold">${inv.total.toFixed(2)}</td>
            <td class="p-3 text-gray-500">${new Date(inv.date).toLocaleDateString()}</td>
        </tr>
    `).join('');
}

// --- Products Logic ---
function renderProducts() {
    const tbody = document.getElementById('products-table-body');
    tbody.innerHTML = db.products.map(p => `
        <tr class="hover:bg-gray-700/50">
            <td class="p-4 font-mono text-white">${p.code}</td>
            <td class="p-4 text-white font-bold">${p.name}</td>
            <td class="p-4 text-green-400 font-bold">${p.salePrice}</td>
            <td class="p-4 ${p.quantity <= p.lowStockThreshold ? 'text-red-400' : 'text-white'} font-bold">${p.quantity}</td>
            <td class="p-4 flex gap-2">
                <button onclick="editProduct('${p.id}')" class="text-green-400"><i data-lucide="edit"></i></button>
                <button onclick="deleteProduct('${p.id}')" class="text-red-400"><i data-lucide="trash-2"></i></button>
            </td>
        </tr>
    `).join('');
    lucide.createIcons();
}

function openProductModal(prod = null) {
    document.getElementById('modal-backdrop').classList.remove('hidden');
    document.getElementById('modal-product').classList.remove('hidden');
    if (prod) {
        document.getElementById('prod-id').value = prod.id;
        document.getElementById('prod-code').value = prod.code;
        document.getElementById('prod-name').value = prod.name;
        document.getElementById('prod-price').value = prod.salePrice;
        document.getElementById('prod-cost').value = prod.purchasePrice;
        document.getElementById('prod-qty').value = prod.quantity;
        document.getElementById('prod-alert').value = prod.lowStockThreshold;
    } else {
        document.getElementById('prod-id').value = '';
        document.querySelectorAll('#modal-product input:not([type=hidden])').forEach(i => i.value = '');
    }
}

function saveProduct() {
    const id = document.getElementById('prod-id').value;
    const prod = {
        id: id || crypto.randomUUID(),
        code: document.getElementById('prod-code').value,
        name: document.getElementById('prod-name').value,
        salePrice: parseFloat(document.getElementById('prod-price').value) || 0,
        purchasePrice: parseFloat(document.getElementById('prod-cost').value) || 0,
        quantity: parseInt(document.getElementById('prod-qty').value) || 0,
        lowStockThreshold: parseInt(document.getElementById('prod-alert').value) || 5,
        supplier: 'Unknown'
    };

    if(!prod.code || !prod.name) return alert('أدخل البيانات الأساسية');

    if (id) {
        db.products = db.products.map(p => p.id === id ? prod : p);
    } else {
        db.products.push(prod);
    }
    saveData('alzoz_products', db.products);
    closeModal('modal-product');
    renderProducts();
}

function deleteProduct(id) {
    if(confirm('حذف المنتج؟')) {
        db.products = db.products.filter(p => p.id !== id);
        saveData('alzoz_products', db.products);
        renderProducts();
    }
}

// --- Invoices Logic ---
function renderInvoices() {
    const term = document.getElementById('invoice-search').value.toLowerCase();
    const tbody = document.getElementById('invoices-table-body');
    
    const filtered = db.invoices.filter(i => i.invoiceNumber.toLowerCase().includes(term));
    
    tbody.innerHTML = filtered.map(inv => `
        <tr class="hover:bg-gray-700/50 ${inv.isRefunded ? 'bg-red-900/10' : ''}">
            <td class="p-4 text-white font-mono font-bold">${inv.invoiceNumber}</td>
            <td class="p-4 text-gray-300">${inv.customerName}</td>
            <td class="p-4 text-gray-400 font-mono text-xs">${new Date(inv.date).toLocaleDateString()}</td>
            <td class="p-4 text-green-400 font-bold">${inv.total.toFixed(2)}</td>
            <td class="p-4">${inv.isRefunded ? '<span class="text-red-400 text-xs font-bold border border-red-800 px-2 py-1 rounded">مسترجع</span>' : '<span class="text-green-400 text-xs font-bold border border-green-800 px-2 py-1 rounded">مكتمل</span>'}</td>
            <td class="p-4"><button onclick="viewInvoice('${inv.id}')" class="bg-gray-700 px-3 py-1 rounded text-white text-xs hover:bg-gray-600">عرض</button></td>
        </tr>
    `).join('');
}

function viewInvoice(id) {
    const inv = db.invoices.find(i => i.id === id);
    if (!inv) return;
    
    const content = document.getElementById('invoice-view-content');
    content.innerHTML = `
        <div class="flex justify-between mb-4">
            <div>
                <p class="text-gray-400 text-xs">رقم الفاتورة</p>
                <p class="text-white font-bold text-lg">${inv.invoiceNumber}</p>
            </div>
            <div class="text-left">
                <p class="text-gray-400 text-xs">التاريخ</p>
                <p class="text-white font-bold">${new Date(inv.date).toLocaleString()}</p>
            </div>
        </div>
        <table class="w-full text-sm mb-4">
            <thead class="bg-gray-700 text-gray-300">
                <tr><th class="p-2 text-right">المنتج</th><th class="p-2 text-center">العدد</th><th class="p-2 text-left">المجموع</th></tr>
            </thead>
            <tbody class="divide-y divide-gray-700">
                ${inv.items.map(i => `<tr><td class="p-2 text-white">${i.name}</td><td class="p-2 text-center text-white">${i.qty}</td><td class="p-2 text-left text-green-400 font-bold">${i.total.toFixed(2)}</td></tr>`).join('')}
            </tbody>
        </table>
        <div class="border-t border-gray-600 pt-2 space-y-1">
            <div class="flex justify-between text-gray-400"><span>المجموع</span><span>${inv.subtotal.toFixed(2)}</span></div>
            <div class="flex justify-between text-gray-400"><span>الضريبة</span><span>${inv.tax.toFixed(2)}</span></div>
            <div class="flex justify-between text-white font-black text-xl mt-2 pt-2 border-t border-gray-600"><span>الإجمالي</span><span>${inv.total.toFixed(2)}</span></div>
        </div>
    `;
    
    document.getElementById('modal-backdrop').classList.remove('hidden');
    document.getElementById('modal-invoice-view').classList.remove('hidden');
    
    const btnRefund = document.getElementById('btn-refund');
    btnRefund.onclick = () => refundInvoice(inv.id);
    btnRefund.classList.toggle('hidden', inv.isRefunded); // Hide if already refunded

    document.getElementById('btn-reprint').onclick = () => printInvoice(inv);
}

function refundInvoice(id) {
    if(!confirm('تأكيد استرجاع الفاتورة؟ ستعود الكميات للمخزن.')) return;
    
    const inv = db.invoices.find(i => i.id === id);
    inv.isRefunded = true;
    
    // Restore stock
    db.products = db.products.map(p => {
        const item = inv.items.find(x => x.productId === p.id);
        if(item) return {...p, quantity: p.quantity + item.qty};
        return p;
    });
    
    saveData('alzoz_invoices', db.invoices);
    saveData('alzoz_products', db.products);
    
    closeModal('modal-invoice-view');
    renderInvoices();
    alert('تم الاسترجاع');
}

// --- Customers Logic ---
function renderCustomers() {
    const grid = document.getElementById('customers-grid');
    grid.innerHTML = db.customers.map(c => `
        <div class="bg-gray-800 p-4 rounded-xl border border-gray-700 flex justify-between items-center">
            <div>
                <h3 class="text-white font-bold text-lg">${c.name}</h3>
                <p class="text-gray-400 font-mono">${c.phone}</p>
            </div>
            <div class="text-right">
                <p class="text-xs text-gray-500">إجمالي المشتريات</p>
                <p class="text-green-400 font-bold text-xl">${c.totalPurchases.toFixed(2)}</p>
            </div>
        </div>
    `).join('');
    if(db.customers.length === 0) grid.innerHTML = '<div class="text-gray-500 text-center">لا يوجد عملاء</div>';
}

// --- Settings Logic ---
function renderSettings() {
    document.getElementById('setting-store-name').value = db.settings.name;
    document.getElementById('setting-tax-number').value = db.settings.taxNumber;
    document.getElementById('setting-tax-percent').value = db.settings.taxPercentage;
}

function saveSettings() {
    db.settings.name = document.getElementById('setting-store-name').value;
    db.settings.taxNumber = document.getElementById('setting-tax-number').value;
    db.settings.taxPercentage = parseFloat(document.getElementById('setting-tax-percent').value);
    saveData('alzoz_settings', db.settings);
    alert('تم الحفظ');
}

// --- Utilities ---
function closeModal(id) {
    document.getElementById(id).classList.add('hidden');
    document.getElementById('modal-backdrop').classList.add('hidden');
}

function setupEventListeners() {
    document.getElementById('form-employee').onsubmit = (e) => {
        e.preventDefault();
        const code = document.getElementById('login-code').value;
        if(code) login({ id:'99', name:'Employee', role:'EMPLOYEE' }); // Simplified logic
    };

    document.getElementById('form-admin').onsubmit = (e) => {
        e.preventDefault();
        const u = document.getElementById('login-username').value;
        const p = document.getElementById('login-password').value;
        if(u === 'admin' && p === '0000') login(db.users[0]);
        else {
            const err = document.getElementById('login-error');
            err.innerText = 'بيانات خاطئة';
            err.classList.remove('hidden');
        }
    };
    
    document.getElementById('pos-search').addEventListener('input', renderPOS);
    document.getElementById('checkout-paid').addEventListener('input', (e) => {
        const paid = parseFloat(e.target.value) || 0;
        const total = parseFloat(document.getElementById('checkout-total-display').innerText);
        const change = paid - total;
        
        const changeBox = document.getElementById('checkout-change-box');
        const changeText = document.getElementById('checkout-change');
        const btn = document.getElementById('btn-confirm-pay');
        
        if (paid > 0) {
            changeBox.classList.remove('hidden');
            changeBox.className = `p-4 rounded-xl text-center border-2 mb-4 ${change >= 0 ? 'bg-blue-900/20 border-blue-800 text-blue-200' : 'bg-red-900/20 border-red-800 text-red-200'}`;
            changeText.innerText = Math.abs(change).toFixed(2);
            btn.disabled = change < 0;
        } else {
            changeBox.classList.add('hidden');
            btn.disabled = true;
        }
    });

    document.getElementById('invoice-search').addEventListener('input', renderInvoices);
}

// --- Virtual Keyboard ---
function setupKeyboard() {
    const keysEn = [
        '1 2 3 4 5 6 7 8 9 0',
        'q w e r t y u i o p',
        'a s d f g h j k l',
        'z x c v b n m'
    ];
    const keysAr = [
        '1 2 3 4 5 6 7 8 9 0',
        'ض ص ث ق ف غ ع ه خ ح ج د',
        'ش س ي ب ل ا ت ن م ك ط',
        'ئ ء ؤ ر لا ى ة و ز ظ'
    ];
    let isAr = false;
    
    function renderKeys() {
        const layout = isAr ? keysAr : keysEn;
        const container = document.getElementById('kb-keys');
        container.innerHTML = '';
        
        layout.forEach(row => {
            const div = document.createElement('div');
            div.className = "flex justify-center gap-1.5";
            row.split(' ').forEach(char => {
                const btn = document.createElement('button');
                btn.className = "bg-gray-700 text-white border border-gray-600 font-bold text-xl rounded-lg w-8 h-10 md:w-12 md:h-12 hover:bg-green-600 active:scale-95 shadow";
                btn.innerText = char;
                btn.onclick = () => typeKey(char);
                div.appendChild(btn);
            });
            container.appendChild(div);
        });

        // Space & Backspace
        const controls = document.createElement('div');
        controls.className = "flex justify-center gap-2 mt-2";
        controls.innerHTML = `
            <button onclick="typeKey(' ')" class="bg-gray-700 text-white border border-gray-600 font-bold rounded-lg w-48 h-10 md:h-12 hover:bg-gray-600 shadow">مسافة</button>
            <button onclick="backspace()" class="bg-red-900/50 border border-red-800 text-white font-bold rounded-lg w-20 h-10 md:h-12 hover:bg-red-700 shadow">⌫</button>
        `;
        container.appendChild(controls);
    }

    window.typeKey = (char) => {
        const active = document.activeElement;
        if (active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA')) {
            active.value += char;
            active.dispatchEvent(new Event('input'));
        }
    };

    window.backspace = () => {
        const active = document.activeElement;
        if (active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA')) {
            active.value = active.value.slice(0, -1);
            active.dispatchEvent(new Event('input'));
        }
    };

    document.getElementById('kb-lang').onclick = () => { isAr = !isAr; renderKeys(); };
    document.getElementById('toggle-keyboard').onclick = () => {
        document.getElementById('virtual-keyboard').classList.toggle('translate-y-full');
    };
    document.getElementById('kb-close').onclick = () => {
        document.getElementById('virtual-keyboard').classList.add('translate-y-full');
    };

    renderKeys();
}