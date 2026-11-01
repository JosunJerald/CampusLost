import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, CheckCheck, Bell, Sparkles, ShieldCheck, FileText, AlertTriangle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';

interface NotificationDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NotificationDrawer: React.FC<NotificationDrawerProps> = ({ isOpen, onClose }) => {
  const { notifications, markNotificationRead, markAllNotificationsRead, currentUser } = useApp();

  const userNotifs = currentUser
    ? notifications.filter((n) => n.userId === currentUser.id || n.userId === 'all')
    : [];
  const unreadCount = userNotifs.filter((n) => !n.read).length;

  const getIcon = (type: string) => {
    switch (type) {
      case 'match':
        return <Sparkles className="w-4 h-4 text-[#2D5A43] dark:text-[#8BB79A]" />;
      case 'claim':
        return <ShieldCheck className="w-4 h-4 text-[#2D5A43] dark:text-[#8BB79A]" />;
      case 'custody':
        return <FileText className="w-4 h-4 text-[#2D5A43] dark:text-[#8BB79A]" />;
      default:
        return <AlertTriangle className="w-4 h-4 text-[#8C5E14] dark:text-[#E8BD68]" />;
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-0 bg-black/30 dark:bg-black/60 backdrop-blur-xs"
            onClick={onClose}
          />

          {/* Drawer Slide-in */}
          <div className="fixed inset-y-0 right-0 max-w-full flex pl-10 pointer-events-none">
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 32, stiffness: 380 }}
              className="w-screen max-w-md bg-[#FBFBFD] dark:bg-[#171918] border-l border-black/[0.08] dark:border-white/[0.08] shadow-[0_20px_50px_rgba(0,0,0,0.12)] flex flex-col pointer-events-auto"
            >
              {/* Header */}
              <div className="p-4 border-b border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between bg-white/80 dark:bg-[#202321]/80 backdrop-blur-md">
                <div className="flex items-center gap-2">
                  <Bell className="w-4 h-4 text-[#1D1D1F] dark:text-[#F5F5F2]" />
                  <h2 className="text-sm font-bold text-[#1D1D1F] dark:text-[#F5F5F2]">Notifications</h2>
                  {unreadCount > 0 && (
                    <span className="bg-[#EAF2ED] dark:bg-[#1E3325] text-[#2D5A43] dark:text-[#8BB79A] border border-[#D1E2D7] dark:border-[#8BB79A]/20 text-[11px] px-2 py-0.2 rounded-full font-medium">
                      {unreadCount} new
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  {unreadCount > 0 && (
                    <button
                      onClick={markAllNotificationsRead}
                      className="text-xs text-[#2D5A43] dark:text-[#8BB79A] hover:underline flex items-center gap-1 font-semibold cursor-pointer"
                    >
                      <CheckCheck className="w-3.5 h-3.5" /> Mark all read
                    </button>
                  )}
                  <motion.button
                    whileTap={{ scale: 0.92 }}
                    onClick={onClose}
                    className="p-1 rounded-full text-[#86868B] dark:text-[#A6AAA6] hover:text-[#1D1D1F] dark:hover:text-[#F5F5F2] hover:bg-black/[0.04] dark:hover:bg-white/[0.08] transition-colors"
                    aria-label="Close notifications"
                  >
                    <X className="w-5 h-5" />
                  </motion.button>
                </div>
              </div>

              {/* List */}
              <div className="flex-1 overflow-y-auto p-3 space-y-2">
                {userNotifs.length === 0 ? (
                  <div className="text-center py-16 px-4">
                    <Bell className="w-9 h-9 text-[#86868B] dark:text-[#7A7F7A] mx-auto mb-2 opacity-40" />
                    <p className="text-sm font-semibold text-[#1D1D1F] dark:text-[#F5F5F2]">No notifications</p>
                    <p className="text-xs text-[#86868B] dark:text-[#A6AAA6] mt-1">
                      You are all caught up with campus match and claim updates.
                    </p>
                  </div>
                ) : (
                  userNotifs.map((notif) => (
                    <motion.div
                      key={notif.id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`p-3.5 rounded-2xl transition-colors ${
                        notif.read
                          ? 'bg-white dark:bg-[#202321] border border-black/[0.06] dark:border-white/[0.08]'
                          : 'bg-[#F2F7F4] dark:bg-[#1A2820] border border-[#CFE4D7] dark:border-[#2D4A37]'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-8 h-8 rounded-xl bg-white dark:bg-[#292D2A] border border-black/[0.06] dark:border-white/[0.08] flex items-center justify-center shrink-0 mt-0.5 shadow-xs">
                          {getIcon(notif.type)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <h3 className={`text-xs ${notif.read ? 'text-[#1D1D1F] dark:text-[#F5F5F2] font-semibold' : 'text-[#204834] dark:text-[#8BB79A] font-bold'}`}>
                              {notif.title}
                            </h3>
                            {!notif.read && (
                              <span className="w-2 h-2 rounded-full bg-[#2D5A43] dark:bg-[#8BB79A] shrink-0" />
                            )}
                          </div>
                          <p className="text-xs text-[#6E6E73] dark:text-[#A6AAA6] mt-1 leading-relaxed">
                            {notif.message}
                          </p>
                          <div className="flex items-center justify-between mt-2.5 pt-1.5 border-t border-black/[0.05] dark:border-white/[0.06]">
                            <span className="text-[10px] text-[#86868B] dark:text-[#7A7F7A] font-mono">
                              {new Date(notif.createdAt).toLocaleDateString([], {
                                month: 'short',
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </span>
                            <div className="flex items-center gap-2">
                              {notif.linkTo && (
                                <Link
                                  to={notif.linkTo}
                                  onClick={() => {
                                    markNotificationRead(notif.id);
                                    onClose();
                                  }}
                                  className="text-[11px] text-[#2D5A43] dark:text-[#8BB79A] font-semibold hover:underline"
                                >
                                  View →
                                </Link>
                              )}
                              {!notif.read && (
                                <button
                                  onClick={() => markNotificationRead(notif.id)}
                                  className="text-[10px] text-[#86868B] dark:text-[#A6AAA6] hover:text-[#1D1D1F] dark:hover:text-[#F5F5F2] cursor-pointer"
                                >
                                  Mark read
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))
                )}
              </div>
            </motion.div>
          </div>
        </div>
      )}
    </AnimatePresence>
  );
};
