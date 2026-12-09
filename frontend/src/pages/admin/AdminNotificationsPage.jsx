import { useState } from 'react';
import { Bell, Check } from 'lucide-react';
import { SAMPLE_NOTIFICATIONS } from '../../data/uiFoundationData';
import { formatDate } from '../../utils/format';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import EmptyState from '../../components/ui/EmptyState';

export default function AdminNotificationsPage() {
  const [notifications, setNotifications] = useState(SAMPLE_NOTIFICATIONS);

  const markRead = (id) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
    );
  };

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#18181B]">Notifications</h1>
          <p className="mt-1 text-xs text-[#71717A] tabular-nums">
            {unreadCount} unread operational alerts
          </p>
        </div>

        {unreadCount > 0 && (
          <Button variant="secondary" size="sm" onClick={markAllRead}>
            <Check className="h-3.5 w-3.5" />
            Mark All Read
          </Button>
        )}
      </div>

      {notifications.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="No notifications"
          description="Low-stock alerts and new order notifications will appear here."
        />
      ) : (
        <div className="divide-y divide-[#E4E4E7] rounded-lg border border-[#E4E4E7] bg-white">
          {notifications.map((n) => (
            <div
              key={n.id}
              className={`flex flex-wrap items-center justify-between gap-4 p-4 ${
                n.isRead ? 'bg-white' : 'bg-[#FAFAF9]'
              }`}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Badge
                    tone={
                      n.type === 'Out of Stock'
                        ? 'danger'
                        : n.type === 'Low Stock'
                        ? 'warning'
                        : 'accent'
                    }
                  >
                    {n.type}
                  </Badge>
                  <span className="text-xs text-[#71717A]">{formatDate(n.createdAt)}</span>
                  {!n.isRead && (
                    <span className="h-2 w-2 rounded-full bg-[#0F766E]" aria-label="Unread" />
                  )}
                </div>
                <p className="text-sm text-[#18181B]">{n.message}</p>
              </div>

              {!n.isRead && (
                <button
                  type="button"
                  onClick={() => markRead(n.id)}
                  className="text-xs font-medium text-[#0F766E] hover:underline"
                >
                  Mark read
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
