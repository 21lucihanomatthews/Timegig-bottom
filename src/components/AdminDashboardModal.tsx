import { useState, useMemo } from 'react';
import { X, TrendingUp, Users, Eye, CheckCircle, XCircle, FileText, Maximize2, DollarSign, Activity } from 'lucide-react';
import { CoinTransaction } from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface AdminDashboardModalProps {
  transactions: CoinTransaction[];
  onClose: () => void;
  onApprove: (id: string) => void;
  onDecline: (id: string) => void;
}

export function AdminDashboardModal({ transactions, onClose, onApprove, onDecline }: AdminDashboardModalProps) {
  const [viewingPop, setViewingPop] = useState<string | null>(null);

  const stats = useMemo(() => {
    const approved = transactions.filter(t => t.status === 'approved');
    const totalProfit = approved.reduce((acc, curr) => {
      const value = parseFloat(curr.price.replace('R', '').replace(',', '.'));
      return acc + value;
    }, 0);

    return {
      totalProfit: totalProfit.toFixed(2),
      activeUsers: 124, // Mock
      onlineUsers: 42, // Mock
      visitsToday: 856 // Mock
    };
  }, [transactions]);

  const pendingTransactions = transactions.filter(t => t.status === 'pending');

  return (
    <div className="fixed inset-0 bg-white z-[200] flex flex-col">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full h-full overflow-hidden flex flex-col"
      >
        {/* Header */}
        <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <div>
            <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
              <TrendingUp className="text-indigo-600" />
              Admin Dashboard
            </h2>
            <p className="text-slate-500 text-sm font-medium">Business health and transaction management</p>
          </div>
          <button 
            onClick={onClose}
            className="p-3 hover:bg-slate-200 rounded-full transition-all"
          >
            <X size={24} className="text-slate-500" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-8 custom-scrollbar space-y-8">
          {/* Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-6 bg-emerald-50 border border-emerald-100 rounded-[2rem]">
              <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-emerald-600 shadow-sm mb-4">
                <DollarSign size={24} />
              </div>
              <p className="text-[10px] font-bold text-emerald-800 uppercase tracking-widest mb-1">Total Profit</p>
              <h3 className="text-2xl font-bold text-emerald-900">R {stats.totalProfit}</h3>
            </div>
            <div className="p-6 bg-indigo-50 border border-indigo-100 rounded-[2rem]">
              <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-indigo-600 shadow-sm mb-4">
                <Users size={24} />
              </div>
              <p className="text-[10px] font-bold text-indigo-800 uppercase tracking-widest mb-1">Active Users</p>
              <h3 className="text-2xl font-bold text-indigo-900">{stats.activeUsers}</h3>
            </div>
            <div className="p-6 bg-amber-50 border border-amber-100 rounded-[2rem]">
              <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-amber-600 shadow-sm mb-4">
                <Activity size={24} />
              </div>
              <p className="text-[10px] font-bold text-amber-800 uppercase tracking-widest mb-1">Online Now</p>
              <h3 className="text-2xl font-bold text-amber-900">{stats.onlineUsers}</h3>
            </div>
            <div className="p-6 bg-slate-50 border border-slate-100 rounded-[2rem]">
              <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-slate-600 shadow-sm mb-4">
                <Eye size={24} />
              </div>
              <p className="text-[10px] font-bold text-slate-800 uppercase tracking-widest mb-1">Daily Visits</p>
              <h3 className="text-2xl font-bold text-slate-900">{stats.visitsToday}</h3>
            </div>
          </div>

          {/* Pending Approvals */}
          <div>
            <div className="flex justify-between items-center mb-4 px-2">
              <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <FileText size={20} className="text-indigo-600" />
                Pending Approvals
                <span className="bg-indigo-100 text-indigo-600 text-xs px-2 py-1 rounded-full">
                  {pendingTransactions.length}
                </span>
              </h3>
            </div>

            {pendingTransactions.length === 0 ? (
              <div className="p-12 text-center bg-slate-50 rounded-[2rem] border border-dashed border-slate-200">
                <CheckCircle size={48} className="mx-auto mb-4 text-emerald-400 opacity-50" />
                <p className="font-bold text-slate-500">All caught up!</p>
                <p className="text-sm text-slate-400">No pending coin top-ups at the moment.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {pendingTransactions.map((tx) => (
                  <div key={tx.id} className="p-6 bg-white border border-slate-100 rounded-[2rem] shadow-sm hover:shadow-md transition-shadow flex flex-col sm:flex-row sm:items-center gap-6">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <span className="font-bold text-slate-800">{tx.userName}</span>
                        <span className="text-[10px] font-bold px-2 py-0.5 bg-slate-100 text-slate-500 rounded-full uppercase">ID: {tx.userId}</span>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-1.5 text-amber-600 bg-amber-50 px-3 py-1 rounded-lg">
                          <DollarSign size={14} />
                          <span className="font-bold">{tx.price}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-indigo-600 bg-indigo-50 px-3 py-1 rounded-lg">
                          <CheckCircle size={14} />
                          <span className="font-bold">{tx.coins} Coins</span>
                        </div>
                        <span className="text-xs text-slate-400">{tx.timestamp}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <button 
                        onClick={() => setViewingPop(tx.popUrl)}
                        className="p-3 bg-slate-100 text-slate-600 rounded-xl hover:bg-slate-200 transition-all flex items-center gap-2 font-bold text-sm"
                      >
                        <Maximize2 size={16} />
                        View POP
                      </button>
                      <button 
                        onClick={() => onDecline(tx.id)}
                        className="p-3 bg-rose-50 text-rose-600 rounded-xl hover:bg-rose-100 transition-all"
                        title="Decline"
                      >
                        <XCircle size={20} />
                      </button>
                      <button 
                        onClick={() => onApprove(tx.id)}
                        className="p-3 bg-emerald-100 text-emerald-700 rounded-xl hover:bg-emerald-200 transition-all flex items-center gap-2 font-bold text-sm shadow-sm"
                      >
                        <CheckCircle size={20} />
                        Approve
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Fullscreen POP Viewer */}
        <AnimatePresence>
          {viewingPop && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[250] bg-slate-900/90 backdrop-blur-sm flex items-center justify-center p-8"
              onClick={() => setViewingPop(null)}
            >
              <div className="relative max-w-4xl max-h-full" onClick={e => e.stopPropagation()}>
                <button 
                  onClick={() => setViewingPop(null)}
                  className="absolute -top-12 -right-12 p-3 text-white hover:bg-white/20 rounded-full transition-all"
                >
                  <X size={32} />
                </button>
                <img 
                  src={viewingPop} 
                  className="w-full h-full object-contain rounded-2xl shadow-2xl bg-white p-2" 
                  alt="Proof of Payment" 
                />
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 px-6 py-2 bg-slate-800/80 backdrop-blur-md text-white text-xs font-bold rounded-full border border-white/20">
                  Proof of Payment (Full Screen)
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
