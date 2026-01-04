import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button, Input, Card } from '../components/UI';
import { Lock, User as UserIcon, Shield, Keyboard as KeyboardIcon, Globe, Delete } from 'lucide-react';

const Login: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'admin' | 'employee'>('employee');
  const [adminUser, setAdminUser] = useState('');
  const [adminPass, setAdminPass] = useState('');
  const [empCode, setEmpCode] = useState('');
  const [error, setError] = useState('');
  
  // Keyboard State
  const [showKeyboard, setShowKeyboard] = useState(false);
  const [keyboardLang, setKeyboardLang] = useState<'en' | 'ar'>('en');
  const [activeField, setActiveField] = useState<'adminUser' | 'adminPass' | 'empCode' | null>(null);

  const { loginAdmin, loginEmployee } = useAuth();
  const navigate = useNavigate();

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (adminUser === 'admin' && loginAdmin(adminPass)) {
      navigate('/dashboard');
    } else {
      setError('بيانات المدير غير صحيحة');
    }
  };

  const handleEmpLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (loginEmployee(empCode)) {
      navigate('/pos');
    } else {
      setError('كود الموظف غير صحيح');
    }
  };

  // Virtual Keyboard Logic
  const handleKeyPress = (key: string) => {
    if (activeField === 'empCode') setEmpCode(prev => prev + key);
    if (activeField === 'adminUser') setAdminUser(prev => prev + key);
    if (activeField === 'adminPass') setAdminPass(prev => prev + key);
  };

  const handleBackspace = () => {
    if (activeField === 'empCode') setEmpCode(prev => prev.slice(0, -1));
    if (activeField === 'adminUser') setAdminUser(prev => prev.slice(0, -1));
    if (activeField === 'adminPass') setAdminPass(prev => prev.slice(0, -1));
  };

  const keysEn = [
    ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'],
    ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
    ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'],
    ['z', 'x', 'c', 'v', 'b', 'n', 'm']
  ];

  const keysAr = [
    ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'],
    ['ض', 'ص', 'ث', 'ق', 'ف', 'غ', 'ع', 'ه', 'خ', 'ح', 'ج', 'د'],
    ['ش', 'س', 'ي', 'ب', 'ل', 'ا', 'ت', 'ن', 'م', 'ك', 'ط'],
    ['ئ', 'ء', 'ؤ', 'ر', 'لا', 'ى', 'ة', 'و', 'ز', 'ظ']
  ];

  const currentKeys = keyboardLang === 'en' ? keysEn : keysAr;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-900 p-4 pb-80 text-gray-100">
      <Card className="w-full max-w-md shadow-2xl border-0 p-0 overflow-hidden relative z-10">
        <div className="bg-green-700 p-8 text-center text-white">
          <h1 className="text-3xl font-bold mb-2">Alzoz-POS</h1>
          <p className="opacity-90">نظام إدارة نقاط البيع الاحترافي</p>
        </div>
        
        <div className="p-8 bg-gray-800">
            <div className="flex border-b border-gray-700 mb-6">
                <button 
                    className={`flex-1 pb-3 text-sm font-medium transition-colors ${activeTab === 'employee' ? 'text-green-500 border-b-2 border-green-500' : 'text-gray-500 hover:text-gray-300'}`}
                    onClick={() => { setActiveTab('employee'); setError(''); setActiveField('empCode'); }}
                >
                    <div className="flex items-center justify-center gap-2">
                        <UserIcon size={16} />
                        تسجيل دخول الموظفين
                    </div>
                </button>
                <button 
                    className={`flex-1 pb-3 text-sm font-medium transition-colors ${activeTab === 'admin' ? 'text-green-500 border-b-2 border-green-500' : 'text-gray-500 hover:text-gray-300'}`}
                    onClick={() => { setActiveTab('admin'); setError(''); setActiveField('adminUser'); }}
                >
                    <div className="flex items-center justify-center gap-2">
                        <Shield size={16} />
                        تسجيل دخول المدير
                    </div>
                </button>
            </div>

            {error && <div className="bg-red-900/30 text-red-400 p-3 rounded-lg mb-4 text-sm text-center border border-red-800">{error}</div>}

            {activeTab === 'employee' ? (
                <form onSubmit={handleEmpLogin} className="space-y-4">
                    <div className="text-center mb-4 text-gray-400 text-sm">أدخل الكود الخاص بك لبدء الوردية</div>
                    <Input 
                        placeholder="كود الموظف" 
                        value={empCode}
                        onChange={(e) => setEmpCode(e.target.value)}
                        onFocus={() => { setShowKeyboard(true); setActiveField('empCode'); }}
                        className="text-center text-lg tracking-widest"
                        type="password"
                        readOnly={showKeyboard} // Prevent native keyboard on mobile if virtual is active
                    />
                    <Button type="submit" className="w-full py-3 text-lg">دخول</Button>
                </form>
            ) : (
                <form onSubmit={handleAdminLogin} className="space-y-4">
                     <Input 
                        placeholder="اسم المستخدم" 
                        value={adminUser}
                        onChange={(e) => setAdminUser(e.target.value)}
                        onFocus={() => { setShowKeyboard(true); setActiveField('adminUser'); }}
                        className="text-right"
                        readOnly={showKeyboard}
                    />
                    <Input 
                        placeholder="كلمة المرور" 
                        type="password"
                        value={adminPass}
                        onChange={(e) => setAdminPass(e.target.value)}
                        onFocus={() => { setShowKeyboard(true); setActiveField('adminPass'); }}
                        className="text-right"
                        readOnly={showKeyboard}
                    />
                    <Button type="submit" className="w-full py-3 text-lg">دخول كمدير</Button>
                </form>
            )}
            
            <button 
                type="button" 
                onClick={() => setShowKeyboard(!showKeyboard)}
                className="mt-4 text-gray-400 hover:text-green-500 flex items-center justify-center gap-2 w-full text-xs"
            >
                <KeyboardIcon size={16} /> {showKeyboard ? 'إخفاء لوحة المفاتيح' : 'إظهار لوحة المفاتيح'}
            </button>
        </div>
        <div className="bg-gray-900 p-4 text-center text-xs text-gray-500">
            Developed by Alzoz OS
        </div>
      </Card>

      {/* Virtual Keyboard */}
      {showKeyboard && (
        <div className="fixed bottom-0 left-0 right-0 bg-gray-800 p-4 pt-6 pb-8 shadow-2xl z-50 animate-slideUp rounded-t-3xl border-t-4 border-green-600">
            <div className="max-w-4xl mx-auto">
                <div className="flex justify-between items-center mb-4 px-2">
                    <button 
                        onClick={() => setKeyboardLang(l => l === 'en' ? 'ar' : 'en')} 
                        className="text-white bg-gray-700 px-4 py-2 rounded-lg hover:bg-gray-600 flex items-center gap-2 font-bold"
                    >
                        <Globe size={18} /> {keyboardLang === 'en' ? 'العربية' : 'English'}
                    </button>
                    <button onClick={() => setShowKeyboard(false)} className="text-gray-400 hover:text-white font-bold">إغلاق ✕</button>
                </div>
                
                <div className="flex flex-col gap-2 select-none">
                    {currentKeys.map((row, i) => (
                        <div key={i} className="flex justify-center gap-1.5">
                            {row.map(char => (
                                <button
                                    key={char}
                                    onClick={() => handleKeyPress(char)}
                                    className="bg-gray-700 text-white border border-gray-600 font-bold text-xl rounded-lg w-10 h-12 md:w-14 md:h-14 hover:bg-green-600 hover:text-white active:bg-green-700 shadow-md transition-all active:scale-95"
                                >
                                    {char}
                                </button>
                            ))}
                        </div>
                    ))}
                    {/* Bottom Row (Space & Backspace) */}
                    <div className="flex justify-center gap-2 mt-2">
                        <button onClick={() => handleKeyPress(' ')} className="bg-gray-700 text-white border border-gray-600 font-bold rounded-lg w-64 h-12 md:h-14 hover:bg-gray-600 shadow-md">مسافة</button>
                        <button onClick={handleBackspace} className="bg-red-900/50 border border-red-800 text-white font-bold rounded-lg w-24 h-12 md:h-14 hover:bg-red-700 shadow-md flex items-center justify-center">
                            <Delete size={24} />
                        </button>
                    </div>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};

export default Login;