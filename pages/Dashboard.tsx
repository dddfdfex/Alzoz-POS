import React from 'react';
import { useData } from '../context/DataContext';
import { Card } from '../components/UI';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts';
import { DollarSign, ShoppingBag, Users, AlertTriangle } from 'lucide-react';

const StatCard = ({ title, value, icon: Icon, color }: any) => (
  <Card className="flex items-center gap-4">
    <div className={`p-4 rounded-full ${color} text-white shadow-lg`}>
      <Icon size={24} />
    </div>
    <div>
      <p className="text-gray-400 text-sm font-bold">{title}</p>
      <h3 className="text-2xl font-black text-white">{value}</h3>
    </div>
  </Card>
);

const Dashboard: React.FC = () => {
  const { invoices, products, customers, settings } = useData();

  const totalSales = invoices.filter(i => !i.isRefunded).reduce((sum, inv) => sum + inv.total, 0);
  const totalInvoices = invoices.filter(i => !i.isRefunded).length;
  const lowStockCount = products.filter(p => p.quantity <= p.lowStockThreshold).length;
  
  // Data for charts
  const salesByDate = invoices.reduce((acc: any, inv) => {
    const date = new Date(inv.date).toLocaleDateString('en-GB');
    if (!inv.isRefunded) {
        acc[date] = (acc[date] || 0) + inv.total;
    }
    return acc;
  }, {});
  
  const chartData = Object.keys(salesByDate).map(date => ({
    date,
    sales: salesByDate[date]
  })).slice(-7); // Last 7 days

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white">لوحة التحكم والتقارير</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="إجمالي المبيعات" value={`${totalSales.toFixed(2)} ${settings.currency}`} icon={DollarSign} color="bg-green-600" />
        <StatCard title="عدد الفواتير" value={totalInvoices} icon={ShoppingBag} color="bg-blue-600" />
        <StatCard title="إجمالي العملاء" value={customers.length} icon={Users} color="bg-purple-600" />
        <StatCard title="نواقص المخزون" value={lowStockCount} icon={AlertTriangle} color="bg-red-600" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="تحليل المبيعات اليومية">
            <div className="h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                        <XAxis dataKey="date" stroke="#9ca3af" />
                        <YAxis stroke="#9ca3af" />
                        <Tooltip 
                            contentStyle={{ backgroundColor: '#1f2937', borderColor: '#374151', color: '#fff' }}
                            itemStyle={{ color: '#fff' }}
                        />
                        <Legend />
                        <Bar dataKey="sales" name="المبيعات" fill="#16a34a" />
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </Card>

        <Card title="أحدث العمليات">
            <div className="overflow-x-auto">
                <table className="w-full text-sm text-right">
                    <thead className="bg-gray-700 text-gray-300">
                        <tr>
                            <th className="p-3">رقم الفاتورة</th>
                            <th className="p-3">المبلغ</th>
                            <th className="p-3">التاريخ</th>
                        </tr>
                    </thead>
                    <tbody className="text-gray-300">
                        {invoices.slice(0, 5).map(inv => (
                            <tr key={inv.id} className="border-b border-gray-700 hover:bg-gray-700/50">
                                <td className="p-3 text-white">{inv.invoiceNumber}</td>
                                <td className="p-3 font-bold text-green-400">{inv.total}</td>
                                <td className="p-3 text-gray-500">{new Date(inv.date).toLocaleDateString()}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;