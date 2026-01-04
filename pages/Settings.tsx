import React, { useState, useEffect } from 'react';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { Button, Input, Card } from '../components/UI';
import { UserRole } from '../types';

const Settings: React.FC = () => {
  const { settings, updateSettings, users, updateUser } = useData();
  const { currentUser } = useAuth();
  
  // Store Settings State
  const [storeData, setStoreData] = useState(settings);

  // Admin Profile State
  const [adminData, setAdminData] = useState({ id: '', name: '', username: '', password: '' });
  
  useEffect(() => {
    // Load current admin data
    const admin = users.find(u => u.role === UserRole.ADMIN);
    if (admin) {
      setAdminData({
        id: admin.id,
        name: admin.name,
        username: admin.username || '',
        password: admin.password || ''
      });
    }
  }, [users]);

  const handleSaveStore = () => {
    updateSettings(storeData);
    alert('تم حفظ إعدادات المتجر بنجاح');
  };

  const handleSaveAdmin = () => {
    // Find the original admin object to ensure we preserve other fields like ID/Role
    const originalAdmin = users.find(u => u.role === UserRole.ADMIN);

    if (originalAdmin && adminData.username && adminData.password) {
      updateUser({
        ...originalAdmin, // Keep original ID and Role
        name: adminData.name,
        username: adminData.username,
        password: adminData.password
      });
      alert('تم تحديث بيانات المدير بنجاح. يرجى إعادة تسجيل الدخول عند الحاجة.');
    } else {
      alert('الرجاء التأكد من إدخال اسم المستخدم وكلمة المرور');
    }
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setStoreData({ ...storeData, logo: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <h1 className="text-2xl font-bold text-white">إعدادات النظام</h1>

      {/* Store Settings Section */}
      <Card title="بيانات المتجر والفاتورة">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="md:col-span-2 space-y-4">
                <Input label="اسم المتجر (يظهر في الفاتورة)" value={storeData.name} onChange={e => setStoreData({...storeData, name: e.target.value})} />
                <Input label="الرقم الضريبي" value={storeData.taxNumber} onChange={e => setStoreData({...storeData, taxNumber: e.target.value})} />
                <div className="flex gap-4">
                     <Input label="نسبة الضريبة %" type="number" value={storeData.taxPercentage} onChange={e => setStoreData({...storeData, taxPercentage: Number(e.target.value)})} />
                     <Input label="العملة" value={storeData.currency} disabled className="opacity-70 cursor-not-allowed" />
                </div>
                <div className="pt-2">
                    <Button onClick={handleSaveStore} className="w-full md:w-auto">حفظ إعدادات المتجر</Button>
                </div>
            </div>
            
            <div className="flex flex-col items-center justify-center border-2 border-dashed border-gray-600 rounded-xl p-6 bg-gray-900/50 h-full">
                {storeData.logo ? (
                    <img src={storeData.logo} alt="Store Logo" className="h-32 object-contain mb-4 bg-white p-2 rounded shadow-sm" />
                ) : (
                    <div className="text-gray-500 mb-4 font-bold">لا يوجد شعار</div>
                )}
                <label className="cursor-pointer bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 shadow-md transition-all font-bold text-sm">
                    رفع شعار جديد
                    <input type="file" className="hidden" accept="image/*" onChange={handleLogoUpload} />
                </label>
            </div>
        </div>
      </Card>

      {/* Admin Settings Section */}
      <Card title="إعدادات حساب المدير" className="border-t-4 border-t-green-600">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input 
                label="الاسم الظاهر للمدير" 
                value={adminData.name} 
                onChange={e => setAdminData({...adminData, name: e.target.value})} 
              />
              <div className="hidden md:block"></div> {/* Spacer */}
              
              <Input 
                label="اسم المستخدم (لتسجيل الدخول)" 
                value={adminData.username} 
                onChange={e => setAdminData({...adminData, username: e.target.value})} 
                className="bg-yellow-900/20 focus:bg-gray-800 border-yellow-800/50"
              />
              <Input 
                label="كلمة المرور" 
                type="text" // Visible for ease of use as requested
                value={adminData.password} 
                onChange={e => setAdminData({...adminData, password: e.target.value})} 
                className="bg-yellow-900/20 focus:bg-gray-800 border-yellow-800/50"
              />
          </div>
          <div className="mt-6 flex justify-end">
            <Button onClick={handleSaveAdmin} variant="warning">تحديث بيانات الدخول</Button>
          </div>
      </Card>
    </div>
  );
};

export default Settings;