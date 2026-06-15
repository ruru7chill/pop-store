import { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Bell, CheckCircle, Info, AlertTriangle, X } from 'lucide-react';
import { AppNotification } from '../types';

interface NotificationToastProps {
  notifications: AppNotification[];
  onDismiss: (id: string) => void;
}

export default function NotificationToast({ notifications, onDismiss }: NotificationToastProps) {
  // Only display the 3 most recent unread in-app push notifications
  const activeNotifications = notifications.filter((notif) => !notif.isRead).slice(0, 3);

  return (
    <div className="fixed top-20 right-4 z-50 flex flex-col gap-3 w-full max-w-sm pointer-events-none md:max-w-md px-4">
      <AnimatePresence>
        {activeNotifications.map((notif) => {
          return (
            <motion.div
              key={notif.id}
              layout
              initial={{ opacity: 0, y: -20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9, x: 50 }}
              transition={{ type: 'spring', stiffness: 300, damping: 25 }}
              className={`pointer-events-auto flex items-start gap-3 p-4 bg-white border rounded-2xl shadow-xl border-sky-100 backdrop-blur-md`}
              id={`toast-${notif.id}`}
            >
              <div className="mt-0.5">
                {notif.type === 'success' && (
                  <div className="p-1 px-1.5 rounded-lg bg-emerald-50 text-emerald-500">
                    <CheckCircle className="w-5 h-5" />
                  </div>
                )}
                {notif.type === 'info' && (
                  <div className="p-1 px-1.5 rounded-lg bg-sky-50 text-sky-500">
                    <Info className="w-5 h-5" />
                  </div>
                )}
                {notif.type === 'alert' && (
                  <div className="p-1 px-1.5 rounded-lg bg-amber-50 text-amber-500">
                    <AlertTriangle className="w-5 h-5" />
                  </div>
                )}
                {notif.type === 'update' && (
                  <div className="p-1 px-1.5 rounded-lg bg-violet-50 text-violet-500">
                    <Bell className="w-5 h-5" />
                  </div>
                )}
              </div>

              <div className="flex-1 min-w-0">
                <span className="text-xs uppercase tracking-wider font-semibold text-sky-400 font-mono block mb-0.5">
                  Notification
                </span>
                <h4 className="text-sm font-semibold text-slate-800 leading-tight">
                  {notif.title}
                </h4>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  {notif.message}
                </p>
                <span className="text-[10px] text-slate-400 mt-2 block font-mono">
                  {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>

              <button
                onClick={() => onDismiss(notif.id)}
                className="text-slate-400 hover:text-slate-600 transition-colors p-1 hover:bg-slate-50 rounded-lg"
                id={`dismiss-btn-${notif.id}`}
                aria-label="Dismiss"
              >
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
