import React from 'react';
import { useData } from '../context/DataContext';
import { Card } from '../components/UI';
import { FileText, Phone, Calendar, DollarSign } from 'lucide-react';

const Customers: React.FC = () => {
  const { customers, invoices, settings } = useData();

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
            <h1 className="text-2xl font-bold text-white">قائمة العملاء</h1>
            <p className="text-gray-400">سجل العملاء والفواتير المرتبطة بهم</p>
        </div>
      </div>

      <div className="grid gap-6">
        {customers.map(c => {
            // Find invoices for this customer
            const customerInvoices = invoices.filter(inv => inv.customerPhone === c.phone && !inv.isRefunded);
            
            return (
                <Card key={c.id} className="hover:shadow-lg transition-shadow border-r-4 border-r-green-500 bg-gray-800">
                    <div className="flex flex-col lg:flex-row justify-between gap-6">
                        {/* Customer Info */}
                        <div className="flex-1 min-w-[250px]">
                            <h3 className="text-xl font-black text-white mb-2">{c.name}</h3>
                            <div className="flex items-center gap-2 text-gray-400 mb-1">
                                <Phone size={16} />
                                <span className="font-bold font-mono text-lg">{c.phone}</span>
                            </div>
                            <div className="flex items-center gap-2 text-gray-500 text-sm">
                                <Calendar size={16} />
                                <span>آخر شراء: {new Date(c.lastPurchaseDate).toLocaleDateString('ar-EG')}</span>
                            </div>
                            <div className="mt-3 inline-flex items-center gap-2 bg-green-900/30 px-3 py-1 rounded-lg border border-green-800">
                                <DollarSign size={16} className="text-green-400" />
                                <span className="text-sm font-bold text-green-300">إجمالي المشتريات: {c.totalPurchases.toFixed(2)} {settings.currency}</span>
                            </div>
                        </div>

                        {/* Invoices List */}
                        <div className="flex-[2] bg-gray-900/50 rounded-xl p-4 border border-gray-700">
                            <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-1">
                                <FileText size={14} /> أرقام الفواتير السابقة
                            </h4>
                            <div className="flex flex-wrap gap-2">
                                {customerInvoices.length > 0 ? (
                                    customerInvoices.map(inv => (
                                        <div key={inv.id} className="bg-gray-800 px-3 py-1.5 rounded border border-gray-600 shadow-sm flex flex-col items-center min-w-[100px]">
                                            <span className="text-xs font-black text-blue-300 font-mono">{inv.invoiceNumber}</span>
                                            <span className="text-[10px] text-gray-500 font-bold mt-0.5">{inv.total} {settings.currency}</span>
                                        </div>
                                    ))
                                ) : (
                                    <span className="text-sm text-gray-500 italic">لا توجد فواتير نشطة</span>
                                )}
                            </div>
                        </div>
                    </div>
                </Card>
            );
        })}
        {customers.length === 0 && (
            <div className="text-center py-10 text-gray-500 bg-gray-800 rounded-xl shadow border border-gray-700">
                لا يوجد عملاء مسجلين حتى الآن
            </div>
        )}
      </div>
    </div>
  );
};

export default Customers;