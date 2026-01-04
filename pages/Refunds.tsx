import React, { useState, useMemo } from 'react';
import { useData } from '../context/DataContext';
import { Card, Button, Input } from '../components/UI';
import { AlertTriangle, RotateCcw, Search, CheckCircle, XCircle } from 'lucide-react';

const Refunds: React.FC = () => {
  const { invoices, refundInvoice, settings } = useData();
  const [searchInput, setSearchInput] = useState('');
  const [searchedId, setSearchedId] = useState<string | null>(null);
  const [error, setError] = useState('');

  // Derive the found invoice directly from the context invoices array.
  // This ensures that when 'refundInvoice' updates the context, this variable updates immediately.
  const foundInvoice = useMemo(() => {
    if (!searchedId) return null;
    return invoices.find(i => i.id === searchedId) || null;
  }, [invoices, searchedId]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSearchedId(null);
    
    if (!searchInput.trim()) {
        setError('الرجاء إدخال رقم الفاتورة');
        return;
    }

    const term = searchInput.toLowerCase().trim();
    // Allow search by full number (INV-123456) or just numbers (123456)
    const inv = invoices.find(i => {
        const num = i.invoiceNumber.toLowerCase();
        return num === term || num.includes(term) || num.endsWith(term);
    });
    
    if (inv) {
      setSearchedId(inv.id);
    } else {
      setError('لم يتم العثور على فاتورة بهذا الرقم. تأكد من الرقم وحاول مرة أخرى.');
    }
  };

  const handleRefund = () => {
    if (!foundInvoice) return;
    
    if (window.confirm(`تأكيد الاسترداد:\n\nسيتم استرجاع الفاتورة رقم ${foundInvoice.invoiceNumber}.\nهل أنت متأكد؟`)) {
      refundInvoice(foundInvoice.id);
      // No need to manually update state; 'foundInvoice' will update automatically via Context
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div className="text-center mb-8">
          <h1 className="text-3xl font-black text-white mb-2">قسم استرداد الفواتير</h1>
          <p className="text-gray-400 font-bold">البحث عن الفواتير واسترجاعها للمخزون</p>
      </div>

      <Card className="shadow-lg border-t-4 border-t-green-600 bg-gray-800">
        <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-4 items-end">
          <div className="flex-1 w-full">
            <Input 
                label="رقم الفاتورة" 
                placeholder="مثال: INV-123456 أو 123456" 
                value={searchInput}
                onChange={e => setSearchInput(e.target.value)}
                autoFocus
                className="text-lg h-14"
            />
          </div>
          <Button type="submit" className="h-14 px-8 w-full md:w-auto text-lg">
            <Search size={22} /> بحث
          </Button>
        </form>
        {error && (
            <div className="mt-4 p-4 bg-red-900/30 border border-red-800 rounded-lg flex items-center gap-3 text-red-400 font-bold animate-pulse">
                <XCircle size={24} />
                {error}
            </div>
        )}
      </Card>

      {foundInvoice && (
        <Card title="بيانات الفاتورة" className="animate-fadeIn shadow-xl ring-1 ring-gray-700 bg-gray-800">
           <div className="space-y-6 text-gray-200">
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-gray-900/50 p-6 rounded-xl border border-gray-700">
                <div>
                    <span className="block text-sm text-gray-500 font-bold mb-1">العميل</span>
                    <span className="block font-black text-xl text-white">{foundInvoice.customerName}</span>
                    <span className="block text-sm text-gray-400 font-bold">{foundInvoice.customerPhone}</span>
                </div>
                <div className="md:text-left">
                    <span className="block text-sm text-gray-500 font-bold mb-1">التاريخ</span>
                    <span className="block font-bold text-white">{new Date(foundInvoice.date).toLocaleString('ar-EG')}</span>
                    <span className="block text-sm text-gray-400 font-bold">{foundInvoice.employeeName}</span>
                </div>
             </div>

             <div>
                <h4 className="font-bold text-white mb-3 border-b border-gray-700 pb-2">قائمة المنتجات</h4>
                <div className="overflow-x-auto">
                    <table className="w-full text-right border-collapse">
                        <thead className="bg-gray-700 text-gray-200">
                            <tr>
                                <th className="p-3 rounded-r-lg font-bold">المنتج</th>
                                <th className="p-3 text-center font-bold">الكمية</th>
                                <th className="p-3 text-center font-bold">السعر</th>
                                <th className="p-3 text-left rounded-l-lg font-bold">الإجمالي</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-700">
                            {foundInvoice.items.map((item, idx) => (
                                <tr key={idx}>
                                    <td className="p-3 font-bold text-gray-100">{item.productName}</td>
                                    <td className="p-3 text-center font-bold text-gray-100">{item.quantity}</td>
                                    <td className="p-3 text-center text-gray-400 font-bold">{item.unitPrice}</td>
                                    <td className="p-3 text-left font-black text-green-400">{item.total}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
             </div>

             <div className="bg-gray-700 p-4 rounded-xl border border-gray-600 space-y-2">
                <div className="flex justify-between text-gray-400 font-bold">
                    <span>المجموع الفرعي</span>
                    <span>{foundInvoice.subtotal.toFixed(2)}</span>
                </div>

                {foundInvoice.discountAmount && foundInvoice.discountAmount > 0 && (
                    <div className="flex justify-between text-red-400 font-bold">
                        <span>الخصم {foundInvoice.discountType === 'PERCENTAGE' ? `(${foundInvoice.discountValue}%)` : ''}</span>
                        <span>- {foundInvoice.discountAmount.toFixed(2)}</span>
                    </div>
                )}

                <div className="flex justify-between text-gray-400 font-bold">
                    <span>الضريبة ({settings.taxPercentage}%)</span>
                    <span>{foundInvoice.taxAmount.toFixed(2)}</span>
                </div>

                <div className="flex justify-between items-center border-t border-gray-600 pt-2 mt-2">
                    <div className="text-gray-200 font-bold text-lg">الإجمالي النهائي</div>
                    <div className="text-3xl font-black text-green-400">{foundInvoice.total.toFixed(2)} {settings.currency}</div>
                </div>
             </div>

             <div className="pt-4 border-t border-gray-700">
                {foundInvoice.isRefunded ? (
                    <div className="bg-red-900/20 border-2 border-red-800 text-red-300 p-6 rounded-xl text-center font-bold text-lg flex flex-col items-center justify-center gap-2">
                        <CheckCircle size={40} className="mb-2 text-red-500"/>
                        تم استرجاع هذه الفاتورة بنجاح
                        <p className="text-sm font-bold text-red-500">عادت الكميات للمخزن وتم خصم المبلغ من المبيعات</p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        <div className="bg-yellow-900/20 p-4 rounded-lg border border-yellow-800 flex gap-3 text-yellow-500 text-sm font-bold">
                            <AlertTriangle className="shrink-0" />
                            <p>تنبيه: سيتم إعادة المنتجات للمخزن وخصم القيمة من التقارير اليومية.</p>
                        </div>
                        <Button variant="danger" onClick={handleRefund} className="w-full py-4 text-xl shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-transform font-bold">
                            <RotateCcw size={24} /> تأكيد واسترجاع الفاتورة
                        </Button>
                    </div>
                )}
             </div>
           </div>
        </Card>
      )}
    </div>
  );
};

export default Refunds;