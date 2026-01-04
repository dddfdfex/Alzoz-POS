import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import { Card, Button, Modal, Input } from '../components/UI';
import { Search, RotateCcw, Eye, FileText, AlertTriangle, CheckCircle } from 'lucide-react';
import { Invoice } from '../types';

const Invoices: React.FC = () => {
  const { invoices, refundInvoice, settings } = useData();
  const [searchTerm, setSearchTerm] = useState('');
  const [viewInvoice, setViewInvoice] = useState<Invoice | null>(null);
  
  // Refund Modal State
  const [refundModalOpen, setRefundModalOpen] = useState(false);
  const [refundSearchInput, setRefundSearchInput] = useState('');
  const [foundInvoiceForRefund, setFoundInvoiceForRefund] = useState<Invoice | null>(null);

  const filtered = invoices.filter(inv => 
    inv.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
    inv.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    inv.customerPhone.includes(searchTerm)
  );

  const handleRefundSearch = () => {
    const inv = invoices.find(i => i.invoiceNumber === refundSearchInput);
    if (inv) {
        setFoundInvoiceForRefund(inv);
    } else {
        alert('لم يتم العثور على فاتورة بهذا الرقم');
        setFoundInvoiceForRefund(null);
    }
  };

  const processRefund = () => {
    if (foundInvoiceForRefund) {
        if (confirm(`هل أنت متأكد من استرجاع الفاتورة رقم ${foundInvoiceForRefund.invoiceNumber}؟\nسيتم إعادة المنتجات للمخزن وخصم المبلغ من المبيعات.`)) {
            refundInvoice(foundInvoiceForRefund.id);
            setRefundModalOpen(false);
            setFoundInvoiceForRefund(null);
            setRefundSearchInput('');
            alert('تم استرجاع الفاتورة بنجاح');
        }
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
            <h1 className="text-3xl font-black text-white">الفواتير والمبيعات</h1>
            <p className="text-gray-400 mt-1">عرض سجل المبيعات وإدارة المرتجعات</p>
        </div>
        <div className="flex gap-3">
             <Button variant="warning" onClick={() => setRefundModalOpen(true)}>
                <RotateCcw size={20} />
                استرجاع فاتورة
            </Button>
        </div>
      </div>
      
      <div className="relative">
        <Search className="absolute right-4 top-3.5 text-gray-400" />
        <Input 
            className="w-full pr-12 text-lg shadow-sm"
            placeholder="بحث سريع برقم الفاتورة، اسم العميل، او الهاتف..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
        />
      </div>

      <Card className="overflow-hidden p-0 border-0 shadow-lg bg-gray-800">
        <div className="overflow-x-auto">
            <table className="w-full text-right text-sm text-gray-300">
                <thead className="bg-gray-700 text-gray-200 border-b-2 border-gray-600">
                    <tr>
                        <th className="p-4 font-extrabold">رقم الفاتورة</th>
                        <th className="p-4 font-extrabold">العميل</th>
                        <th className="p-4 font-extrabold">التاريخ</th>
                        <th className="p-4 font-extrabold">الإجمالي</th>
                        <th className="p-4 font-extrabold">الموظف</th>
                        <th className="p-4 font-extrabold">الحالة</th>
                        <th className="p-4 font-extrabold text-center">الإجراءات</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-700">
                    {filtered.map(inv => (
                        <tr key={inv.id} className={`hover:bg-gray-700/50 transition-colors ${inv.isRefunded ? 'bg-red-900/10' : ''}`}>
                            <td className="p-4 font-bold text-white flex items-center gap-2">
                                <FileText size={16} className="text-gray-500"/>
                                {inv.invoiceNumber}
                            </td>
                            <td className="p-4">
                                <div className="font-bold text-gray-200">{inv.customerName}</div>
                                <div className="text-xs text-gray-500">{inv.customerPhone}</div>
                            </td>
                            <td className="p-4 text-gray-400" dir="ltr">
                                {new Date(inv.date).toLocaleDateString()} <span className="text-xs text-gray-500">{new Date(inv.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                            </td>
                            <td className="p-4 font-black text-green-400 text-lg">
                                {inv.total.toFixed(2)} <span className="text-xs font-normal text-gray-500">{settings.currency}</span>
                            </td>
                            <td className="p-4 text-gray-400">{inv.employeeName}</td>
                            <td className="p-4">
                                {inv.isRefunded ? 
                                    <span className="inline-flex items-center gap-1 bg-red-900/30 text-red-400 px-3 py-1 rounded-full text-xs font-bold border border-red-800">
                                        <AlertTriangle size={12} /> مسترجع
                                    </span> : 
                                    <span className="inline-flex items-center gap-1 bg-green-900/30 text-green-400 px-3 py-1 rounded-full text-xs font-bold border border-green-800">
                                        <CheckCircle size={12} /> مكتمل
                                    </span>
                                }
                            </td>
                            <td className="p-4 text-center">
                                <Button variant="secondary" className="mx-auto" onClick={() => setViewInvoice(inv)}>
                                    <Eye size={18}/> عرض
                                </Button>
                            </td>
                        </tr>
                    ))}
                    {filtered.length === 0 && (
                        <tr>
                            <td colSpan={7} className="p-8 text-center text-gray-500">
                                لا توجد فواتير مطابقة للبحث
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
      </Card>

      {/* View Invoice Modal */}
      <Modal isOpen={!!viewInvoice} onClose={() => setViewInvoice(null)} title="تفاصيل الفاتورة">
        {viewInvoice && (
          <>
            <div className="space-y-6 no-print text-gray-200">
                <div className={`p-4 rounded-lg border flex justify-between items-center ${viewInvoice.isRefunded ? 'bg-red-900/20 border-red-800' : 'bg-gray-700 border-gray-600'}`}>
                    <div>
                        <p className="text-sm text-gray-400">رقم الفاتورة</p>
                        <p className="font-black text-xl text-white">{viewInvoice.invoiceNumber}</p>
                    </div>
                    <div className="text-left">
                        <p className="text-sm text-gray-400">الحالة</p>
                        <p className={`font-bold ${viewInvoice.isRefunded ? 'text-red-400' : 'text-green-400'}`}>
                            {viewInvoice.isRefunded ? 'تم الاسترجاع' : 'مدفوعة'}
                        </p>
                    </div>
                </div>

                <div>
                    <h4 className="font-bold text-white mb-2 border-b border-gray-700 pb-1">المنتجات</h4>
                    <table className="w-full text-sm">
                        <thead className="bg-gray-700 text-gray-300">
                            <tr>
                                <th className="p-2 text-right">المنتج</th>
                                <th className="p-2 text-center">الكمية</th>
                                <th className="p-2 text-center">السعر</th>
                                <th className="p-2 text-left">الإجمالي</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-700">
                            {viewInvoice.items.map((item, i) => (
                                <tr key={i}>
                                    <td className="p-2 font-medium">{item.productName}</td>
                                    <td className="p-2 text-center">{item.quantity}</td>
                                    <td className="p-2 text-center">{item.unitPrice}</td>
                                    <td className="p-2 text-left font-bold">{item.total}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <div className="bg-gray-700 p-4 rounded-lg space-y-2">
                    <div className="flex justify-between text-gray-300">
                        <span>المجموع الفرعي</span>
                        <span>{viewInvoice.subtotal.toFixed(2)}</span>
                    </div>

                    {viewInvoice.discountAmount && viewInvoice.discountAmount > 0 && (
                        <div className="flex justify-between text-red-400 font-bold">
                            <span>الخصم {viewInvoice.discountType === 'PERCENTAGE' ? `(${viewInvoice.discountValue}%)` : ''}</span>
                            <span>- {viewInvoice.discountAmount.toFixed(2)}</span>
                        </div>
                    )}

                    <div className="flex justify-between text-gray-300">
                        <span>الضريبة</span>
                        <span>{viewInvoice.taxAmount.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between font-black text-2xl text-green-400 border-t pt-2 border-gray-600">
                        <span>الإجمالي</span>
                        <span>{viewInvoice.total.toFixed(2)} {settings.currency}</span>
                    </div>

                    {viewInvoice.paidAmount !== undefined && (
                        <div className="border-t border-gray-600 pt-2 mt-2">
                            <div className="flex justify-between text-gray-200 font-bold">
                                <span>المدفوع</span>
                                <span>{viewInvoice.paidAmount.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between text-gray-200 font-bold">
                                <span>الباقي</span>
                                <span>{viewInvoice.changeAmount.toFixed(2)}</span>
                            </div>
                        </div>
                    )}
                </div>
                
                <div className="flex justify-end gap-3 pt-4">
                    <Button variant="secondary" onClick={() => setViewInvoice(null)}>إغلاق</Button>
                    <Button onClick={() => window.print()}>طباعة نسخة</Button>
                </div>
            </div>

            {/* Hidden Print Template for Reprinting */}
            <div className="print-only fixed inset-0 bg-white z-[200] p-0 text-black font-sans">
                <div className="max-w-[80mm] mx-auto pt-2 pb-4">
                    <div className="text-center mb-3">
                        {settings.logo && (
                            <div className="flex justify-center mb-1">
                                <img src={settings.logo} alt="Logo" className="h-16 object-contain" />
                            </div>
                        )}
                        <h1 className="text-xl font-black uppercase tracking-wide">{settings.name}</h1>
                        <p className="text-[10px] font-bold text-gray-600">رقم ضريبي: {settings.taxNumber}</p>
                    </div>

                    <div className="border-t-2 border-b-2 border-black py-1 mb-2">
                        <div className="flex justify-between text-[10px] font-bold">
                            <span>رقم الفاتورة:</span>
                            <span className="font-mono">{viewInvoice.invoiceNumber}</span>
                        </div>
                        <div className="flex justify-between text-[10px] font-bold">
                            <span>التاريخ:</span>
                            <span>{new Date(viewInvoice.date).toLocaleDateString('en-GB')} {new Date(viewInvoice.date).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}</span>
                        </div>
                        {viewInvoice.isRefunded && (
                            <div className="text-center text-xs font-black uppercase border-2 border-black mt-1">نسخة استرجاع</div>
                        )}
                    </div>

                    <div className="mb-2 text-[11px] font-bold leading-tight">
                        <p className="mb-0.5"><span className="inline-block w-10">العميل:</span> {viewInvoice.customerName}</p>
                        <p className="mb-0.5"><span className="inline-block w-10">الهاتف:</span> {viewInvoice.customerPhone}</p>
                        <p className="mb-0.5"><span className="inline-block w-10">الكاشير:</span> {viewInvoice.employeeName}</p>
                    </div>

                    <table className="w-full text-[11px] mb-2 border-collapse font-bold">
                        <thead>
                            <tr className="border-b border-black">
                                <th className="text-right py-1">الصنف</th>
                                <th className="text-center w-8 py-1">الكمية</th>
                                <th className="text-left w-12 py-1">السعر</th>
                            </tr>
                        </thead>
                        <tbody>
                            {viewInvoice.items.map((item, idx) => (
                                <tr key={idx} className="border-b border-gray-300 border-dashed">
                                    <td className="py-1 pr-1 leading-tight">{item.productName}</td>
                                    <td className="text-center py-1 font-mono">{item.quantity}</td>
                                    <td className="text-left py-1 font-mono">{item.total.toFixed(2)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    <div className="space-y-1 font-black text-[11px] border-t border-black pt-2">
                        <div className="flex justify-between">
                            <span>المجموع الفرعي:</span>
                            <span className="font-mono">{viewInvoice.subtotal.toFixed(2)}</span>
                        </div>
                        
                        {viewInvoice.discountAmount && viewInvoice.discountAmount > 0 && (
                            <div className="flex justify-between">
                                <span>الخصم:</span>
                                <span className="font-mono">-{viewInvoice.discountAmount.toFixed(2)}</span>
                            </div>
                        )}

                        <div className="flex justify-between">
                            <span>الضريبة:</span>
                            <span className="font-mono">{viewInvoice.taxAmount.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-base mt-1 border-t-2 border-black pt-1 mb-1">
                            <span>الإجمالي:</span>
                            <span className="font-mono">{viewInvoice.total.toFixed(2)}</span>
                        </div>

                         {viewInvoice.paidAmount !== undefined && (
                            <div className="border-t border-black border-dashed pt-1 mt-1">
                                <div className="flex justify-between">
                                    <span>المدفوع:</span>
                                    <span className="font-mono">{viewInvoice.paidAmount.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span>الباقي:</span>
                                    <span className="font-mono">{viewInvoice.changeAmount.toFixed(2)}</span>
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="mt-6 text-center">
                        <p className="text-[10px] font-bold mb-1">شكراً لزيارتكم</p>
                        <div className="text-[9px] font-bold text-gray-500 border-t border-gray-300 pt-1 mt-1">
                            Powered by Alzoz OS
                        </div>
                    </div>
                </div>
            </div>
          </>
        )}
      </Modal>

      {/* Manual Refund Modal */}
      <Modal isOpen={refundModalOpen} onClose={() => { setRefundModalOpen(false); setFoundInvoiceForRefund(null); }} title="استرجاع فاتورة">
        <div className="space-y-6">
            <div className="bg-orange-900/30 p-4 rounded-lg border border-orange-800 text-sm text-orange-200 flex gap-2 items-start">
                <AlertTriangle className="shrink-0 mt-0.5" size={16} />
                <p>تنبيه: عملية الاسترجاع ستقوم بإعادة الكميات للمخزن تلقائياً ولا يمكن التراجع عنها.</p>
            </div>

            <div className="flex gap-2 items-end">
                <Input 
                    label="رقم الفاتورة" 
                    placeholder="مثال: INV-123456" 
                    value={refundSearchInput}
                    onChange={e => setRefundSearchInput(e.target.value)}
                    autoFocus
                />
                <Button onClick={handleRefundSearch} className="mb-0.5 h-[50px]">بحث</Button>
            </div>

            {foundInvoiceForRefund && (
                <div className="animate-fadeIn border border-gray-600 rounded-xl p-4 bg-gray-800 mt-4 text-gray-200">
                    <div className="flex justify-between mb-2">
                        <span className="font-bold text-gray-400">العميل:</span>
                        <span>{foundInvoiceForRefund.customerName}</span>
                    </div>
                    <div className="flex justify-between mb-2">
                        <span className="font-bold text-gray-400">التاريخ:</span>
                        <span>{new Date(foundInvoiceForRefund.date).toLocaleDateString()}</span>
                    </div>
                    <div className="flex justify-between mb-4">
                        <span className="font-bold text-gray-400">قيمة الفاتورة:</span>
                        <span className="font-black text-xl text-green-400">{foundInvoiceForRefund.total} {settings.currency}</span>
                    </div>
                    
                    {foundInvoiceForRefund.isRefunded ? (
                        <div className="bg-red-900/40 text-red-300 p-3 rounded-lg text-center font-bold border border-red-800">
                            هذه الفاتورة مسترجعة بالفعل
                        </div>
                    ) : (
                        <Button variant="danger" className="w-full py-3" onClick={processRefund}>
                            تأكيد الاسترجاع الكامل
                        </Button>
                    )}
                </div>
            )}
        </div>
      </Modal>
    </div>
  );
};

export default Invoices;