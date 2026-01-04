import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import { Product } from '../types';
import { Button, Input, Modal, Card } from '../components/UI';
import { Edit, Trash2, Plus } from 'lucide-react';

const Products: React.FC = () => {
  const { products, addProduct, updateProduct, deleteProduct, suppliers, addSupplier } = useData();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  
  const [formData, setFormData] = useState<Partial<Product>>({
    code: '', name: '', purchasePrice: 0, salePrice: 0, quantity: 0, supplier: '', lowStockThreshold: 5
  });

  const handleSubmit = () => {
    if (!formData.code || !formData.name) return;
    
    const prod: Product = {
      id: editingProduct ? editingProduct.id : crypto.randomUUID(),
      code: formData.code!,
      name: formData.name!,
      purchasePrice: Number(formData.purchasePrice),
      salePrice: Number(formData.salePrice),
      quantity: Number(formData.quantity),
      supplier: formData.supplier || '',
      lowStockThreshold: Number(formData.lowStockThreshold)
    };

    if (editingProduct) updateProduct(prod);
    else addProduct(prod);

    setIsModalOpen(false);
    setEditingProduct(null);
    setFormData({ code: '', name: '', purchasePrice: 0, salePrice: 0, quantity: 0, supplier: '', lowStockThreshold: 5 });
  };

  const openEdit = (p: Product) => {
    setEditingProduct(p);
    setFormData(p);
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-white">إدارة المنتجات والمخزون</h1>
        <Button onClick={() => { setEditingProduct(null); setFormData({ code: '', name: '', purchasePrice: 0, salePrice: 0, quantity: 0, supplier: '', lowStockThreshold: 5 }); setIsModalOpen(true); }}>
            <Plus size={18} /> إضافة منتج جديد
        </Button>
      </div>

      <Card className="overflow-hidden">
        <table className="w-full text-right text-gray-300">
            <thead className="bg-gray-700 text-gray-200 font-semibold border-b border-gray-600">
                <tr>
                    <th className="p-4">الكود</th>
                    <th className="p-4">الاسم</th>
                    <th className="p-4">سعر الشراء</th>
                    <th className="p-4">سعر البيع</th>
                    <th className="p-4">الكمية</th>
                    <th className="p-4">المورد</th>
                    <th className="p-4">الإجراءات</th>
                </tr>
            </thead>
            <tbody className="divide-y divide-gray-700">
                {products.map(p => (
                    <tr key={p.id} className="hover:bg-gray-700/50 transition-colors">
                        <td className="p-4 text-white font-mono">{p.code}</td>
                        <td className="p-4 font-medium text-white">{p.name}</td>
                        <td className="p-4">{p.purchasePrice}</td>
                        <td className="p-4 text-green-400 font-bold">{p.salePrice}</td>
                        <td className={`p-4 ${p.quantity <= p.lowStockThreshold ? 'text-red-400 font-bold' : ''}`}>
                            {p.quantity}
                        </td>
                        <td className="p-4">{p.supplier}</td>
                        <td className="p-4 flex gap-2">
                            <button onClick={() => openEdit(p)} className="text-green-400 hover:text-green-300"><Edit size={18} /></button>
                            <button onClick={() => deleteProduct(p.id)} className="text-red-400 hover:text-red-300"><Trash2 size={18} /></button>
                        </td>
                    </tr>
                ))}
            </tbody>
        </table>
      </Card>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingProduct ? "تعديل منتج" : "إضافة منتج جديد"}>
        <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
                <Input label="كود المنتج" value={formData.code} onChange={e => setFormData({...formData, code: e.target.value})} />
                <Input label="اسم المنتج" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
            </div>
            <div className="grid grid-cols-2 gap-4">
                <Input label="سعر الشراء" type="number" value={formData.purchasePrice} onChange={e => setFormData({...formData, purchasePrice: Number(e.target.value)})} />
                <Input label="سعر البيع" type="number" value={formData.salePrice} onChange={e => setFormData({...formData, salePrice: Number(e.target.value)})} />
            </div>
            <div className="grid grid-cols-2 gap-4">
                <Input label="الكمية المتاحة" type="number" value={formData.quantity} onChange={e => setFormData({...formData, quantity: Number(e.target.value)})} />
                <Input label="حد التنبيه للنواقص" type="number" value={formData.lowStockThreshold} onChange={e => setFormData({...formData, lowStockThreshold: Number(e.target.value)})} />
            </div>
            <Input label="المورد" value={formData.supplier} onChange={e => setFormData({...formData, supplier: e.target.value})} />
            
            <div className="flex justify-end gap-2 mt-4">
                <Button variant="secondary" onClick={() => setIsModalOpen(false)}>إلغاء</Button>
                <Button onClick={handleSubmit}>حفظ</Button>
            </div>
        </div>
      </Modal>
    </div>
  );
};

export default Products;