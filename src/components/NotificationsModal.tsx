import { X, Bell, Trash2, CheckCircle, Clock } from 'lucide-react';
import { Notification } from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface NotificationsModalProps {
  notifications: Notification[];
  onClose: () => void;
  onClearAll: () => void;
  onMarkAsRead: (id: number) => void;
  onMarkAllAsRead: () => void;
}

export function NotificationsModal({ 
  notifications, 
  onClose, 
  onClearAll, 
  onMarkAsRead,
  onMarkAllAsRead
}: NotificationsModalProps) {
  return (
    <div className="fixed inset-0 bg-white z-[120] overflow-hidden flex flex-col">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 20 }}
        className="bg-white w-full h-full flex flex-col overflow-hidden"
      >
        <div className="border-b border-slate-100 bg-white z-10 shrink-0">
          <div className="max-w-3xl mx-auto w-full px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-indigo-100 text-indigo-600 rounded-xl flex items-center justify-center">
                <Bell size={20} />
              </div>
              <h2 className="text-xl font-bold text-slate-800">Notifications</h2>
            </div>
            <button onClick={onClose} className="p-2.5 hover:bg-slate-100 rounded-full transition-colors text-slate-500">
              <X size={22} />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto w-full p-6">
          <div className="max-w-3xl mx-auto w-full space-y-4">
            {notifications.length === 0 ? (
              <div className="h-96 flex flex-col items-center justify-center text-slate-400">
                <Bell size={64} className="mb-4 opacity-20" />
                <p className="font-bold text-lg">All caught up!</p>
                <p className="text-sm">No new notifications at the moment.</p>
              </div>
            ) : (
              <AnimatePresence initial={false}>
                {notifications.map((notif) => (
                  <motion.div 
                    key={notif.id}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className={`p-5 rounded-2xl border transition-all ${
                      notif.isRead 
                        ? 'bg-white border-slate-100 opacity-60' 
                        : 'bg-indigo-50/30 border-indigo-100 shadow-sm'
                    }`}
                  >
                    <div className="flex justify-between items-start gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2.5 mb-1.5">
                          {!notif.isRead && (
                            <div className="w-2.5 h-2.5 bg-indigo-500 rounded-full shrink-0" />
                          )}
                          <h3 className="font-bold text-slate-800 text-base">{notif.title}</h3>
                        </div>
                        <p className="text-slate-600 text-sm leading-relaxed mb-3">{notif.message}</p>
                        <div className="flex items-center gap-1.5 text-xs text-slate-400 font-medium">
                          <Clock size={14} />
                          {notif.time}
                        </div>
                      </div>
                      {!notif.isRead && (
                        <button 
                          onClick={() => onMarkAsRead(notif.id)}
                          className="p-2 hover:bg-indigo-100 text-indigo-500 rounded-xl transition-colors shrink-0"
                          title="Mark as read"
                        >
                          <CheckCircle size={18} />
                        </button>
                      )}
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            )}
          </div>
        </div>

        {notifications.length > 0 && (
          <div className="border-t border-slate-100 bg-slate-50/50 shrink-0 z-10">
            <div className="max-w-3xl mx-auto w-full px-6 py-4 flex gap-4">
              <button 
                onClick={onMarkAllAsRead}
                className="flex-1 py-3 font-bold text-sm text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-xl transition-colors shadow-sm"
              >
                Mark all as read
              </button>
              <button 
                onClick={onClearAll}
                className="flex-1 py-3 font-bold text-sm text-rose-600 bg-rose-50 hover:bg-rose-100 rounded-xl transition-colors flex items-center justify-center gap-2 shadow-sm"
              >
                <Trash2 size={16} />
                Clear all
              </button>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
