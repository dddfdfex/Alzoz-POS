import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import { Card, Button, Input, Modal } from '../components/UI';
import { User, UserRole } from '../types';
import { UserPlus } from 'lucide-react';

const Employees: React.FC = () => {
  const { users, addUser } = useData();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [code, setCode] = useState('');

  const employees = users.filter(u => u.role === UserRole.EMPLOYEE);

  const handleAdd = () => {
    if (name && code) {
        addUser({
            id: crypto.randomUUID(),
            name,
            code,
            role: UserRole.EMPLOYEE
        });
        setIsModalOpen(false);
        setName('');
        setCode('');
    }
  };

  return (
    <div className="space-y-6">
       <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-white">الموظفين</h1>
        <Button onClick={() => setIsModalOpen(true)}>
            <UserPlus size={18} /> إضافة موظف
        </Button>
      </div>
      <Card>
        <table className="w-full text-right text-sm text-gray-300">
            <thead className="bg-gray-700 text-white border-b border-gray-600">
                <tr>
                    <th className="p-3">اسم الموظف</th>
                    <th className="p-3">كود الدخول</th>
                    <th className="p-3">الدور</th>
                </tr>
            </thead>
            <tbody>
                {employees.map(u => (
                    <tr key={u.id} className="border-b border-gray-700 hover:bg-gray-700/50">
                        <td className="p-3 font-medium text-white">{u.name}</td>
                        <td className="p-3 font-mono bg-gray-900/50 rounded inline-block m-1 px-2 text-green-400">{u.code}</td>
                        <td className="p-3">كاشير / مبيعات</td>
                    </tr>
                ))}
            </tbody>
        </table>
      </Card>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="إضافة موظف جديد">
        <div className="space-y-4">
            <Input label="اسم الموظف" value={name} onChange={e => setName(e.target.value)} />
            <Input label="كود الدخول (يستخدم لتسجيل الدخول)" value={code} onChange={e => setCode(e.target.value)} />
             <div className="flex justify-end gap-2 mt-4">
                <Button variant="secondary" onClick={() => setIsModalOpen(false)}>إلغاء</Button>
                <Button onClick={handleAdd}>إضافة</Button>
            </div>
        </div>
      </Modal>
    </div>
  );
};

export default Employees;