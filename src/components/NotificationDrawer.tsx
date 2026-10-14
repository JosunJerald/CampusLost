import React from 'react';
import { X, CheckCheck, Bell, Sparkles, ShieldCheck, FileText, AlertTriangle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';

interface NotificationDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NotificationDrawer: React.FC<NotificationDrawerProps> = ({ isOpen, onClose }) => {
  const { notifications, markNotificationRead, markAllNotificationsRead, currentUser } = useApp();

  if (!isOpen) return null;

  const userNotifs = currentUser
    ? notifications.filter((n) => n.userId === currentUser.id || n.userId === 'all')
    : [];
  const unreadCount = userNotifs.filter((n) => !n.read).length;

  const getIcon = (type: string) => {
    switch (type) {
      case 'match':
        return <Sparkles className="w-4 h-4 text-purple-600" />;
      case 'claim':
        return <ShieldCheck className="w-4 h-4 text-emerald-600" />;
      case 'custody':
        return <FileText className="w-4 h-4 text-blue-600" />;
      default:
        return <AlertTriangle className="w-4 h-4 text-amber-600" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity" onClick={onClose} />
      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-surface-container-lowest border-l border-outline-variant shadow-2xl flex flex-col">
          {/* Header */}
          <div className="p-4 border-b border-outline-variant flex items-center justify-between bg-surface-container-low">
            <div className="flex items-center gap-2">
              <Bell className="w-5 h-5 text-primary" />
              <h2 className="text-base font-semibold text-on-surface">Campus Notifications</h2>
              {unreadCount > 0 && (
                <span className="bg-primary text-white text-xs px-2 py-0.5 rounded-full font-bold">
                  {unreadCount} new
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              {unreadCount > 0 && (
                <button
                  onClick={markAllNotificationsRead}
                  className="text-xs text-primary hover:underline flex items-center gap-1 font-medium"
                >
                  <CheckCheck className="w-3.5 h-3.5" /> Mark all read
                </button>
              )}
              <button
                onClick={onClose}
                className="p-1 rounded-lg text-outline hover:text-on-surface hover:bg-surface-container transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* List */}
          <div className="flex-1 overflow-y-auto divide-y divide-outline-variant/60 p-2">
            {userNotifs.length === 0 ? (
              <div className="text-center py-16 px-4">
                <Bell className="w-10 h-10 text-outline mx-auto mb-2 opacity-40" />
                <p className="text-sm font-semibold text-on-surface">No notifications</p>
                <p className="text-xs text-on-surface-variant mt-1">
                  You are all caught up with campus match and claim activities.
                </p>
              </div>
            ) : (
              userNotifs.map((notif) => (
                <div
                  key={notif.id}
                  className={`p-3.5 rounded-xl transition-colors ${
                    notif.read ? 'bg-transparent' : 'bg-primary/5 border border-primary/10'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-surface-container flex items-center justify-center shrink-0 mt-0.5">
                      {getIcon(notif.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className={`text-xs font-semibold ${notif.read ? 'text-on-surface' : 'text-primary'}`}>
                          {notif.title}
                        </h3>
                        {!notif.read && (
                          <span className="w-2 h-2 rounded-full bg-primary shrink-0" />
                        )}
                      </div>
                      <p className="text-xs text-on-surface-variant mt-1 leading-relaxed">
                        {notif.message}
                      </p>
                      <div className="flex items-center justify-between mt-2 pt-1 border-t border-outline-variant/40">
                        <span className="text-[10px] text-outline">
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
                              className="text-[11px] text-primary font-semibold hover:underline"
                            >
                              View &rarr;
                            </Link>
                          )}
                          {!notif.read && (
                            <button
                              onClick={() => markNotificationRead(notif.id)}
                              className="text-[10px] text-outline hover:text-on-surface"
                            >
                              Mark read
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer Notice */}
          <div className="p-3 bg-surface-container-low border-t border-outline-variant text-[11px] text-outline text-center">
            Demonstration alert node: updates trigger from local browser events.
          </div>
        </div>
      </div>
    </div>
  );
};
