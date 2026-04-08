import React, { useState } from 'react';
import { Layout } from './components/Layout';
import { Dashboard } from './components/Dashboard';
import { ConstructionContracts } from './components/ConstructionContracts';
import { Estimator } from './components/Estimator';
import { ConstructionForms } from './components/ConstructionForms';
import { PDFTools } from './components/PDFTools';
import { NormsFloatingButton } from './components/NormsFloatingButton';
import { motion, AnimatePresence } from 'motion/react';
import { Lock, User, KeyRound, AlertCircle } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (username === 'admin123' && password === '123@') {
      setIsLoggedIn(true);
      setError('');
    } else {
      setError('Tên đăng nhập hoặc mật khẩu không đúng');
    }
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard onTabChange={setActiveTab} />;
      case 'projects':
        return <ConstructionContracts onBack={() => setActiveTab('dashboard')} />;
      case 'estimator':
        return <Estimator onBack={() => setActiveTab('dashboard')} />;
      case 'forms':
        return <ConstructionForms onBack={() => setActiveTab('dashboard')} />;
      case 'pdf-tools':
        return <PDFTools onBack={() => setActiveTab('dashboard')} />;
      default:
        return <Dashboard onTabChange={setActiveTab} />;
    }
  };

  return (
    <>
      <AnimatePresence mode="wait">
        {!isLoggedIn ? (
          <motion.div 
            key="login-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-50 p-4"
          >
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="w-full max-w-sm bg-white rounded-2xl shadow-xl border border-slate-200 p-8"
            >
              <div className="text-center mb-8">
                <div className="w-12 h-12 bg-blue-900 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <Lock className="text-white w-6 h-6" />
                </div>
                <h1 className="text-xl font-bold text-slate-900">Đăng nhập hệ thống</h1>
                <p className="text-slate-500 text-sm mt-1">Vui lòng nhập thông tin để tiếp tục</p>
              </div>

              <form onSubmit={handleLogin} className="space-y-5">
                {error && (
                  <div className="p-3 bg-red-50 text-red-600 rounded-lg text-xs font-bold border border-red-100 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4" />
                    {error}
                  </div>
                )}

                <div className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500 uppercase ml-1">Tài khoản</label>
                    <input 
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-900/5 focus:border-blue-900 transition-all font-medium text-sm"
                      placeholder="Hãy nhập tài khoản"
                      required
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500 uppercase ml-1">Mật khẩu</label>
                    <input 
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-900/5 focus:border-blue-900 transition-all font-medium text-sm"
                      placeholder="Hãy nhập mật khẩu"
                      required
                    />
                  </div>
                </div>

                <button 
                  type="submit"
                  className="w-full py-3 bg-blue-900 hover:bg-blue-800 text-white font-bold rounded-xl transition-all active:scale-[0.98] text-sm"
                >
                  Đăng nhập
                </button>
              </form>
            </motion.div>
          </motion.div>
        ) : (
          <motion.div
            key="main-app"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="min-h-screen"
          >
            <Layout activeTab={activeTab} onTabChange={setActiveTab}>
              {renderContent()}
            </Layout>
            <NormsFloatingButton />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
