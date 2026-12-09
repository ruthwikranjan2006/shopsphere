import { useCallback, useEffect, useState } from 'react';
import { Bell, Check } from 'lucide-react';
import {
  fetchAdminNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '../../services/adminService';
import { formatDate } from '../../utils/format';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import EmptyState from '../../components/ui/EmptyState';
import LoadingSpinner from '../../components/ui/LoadingState';
import ErrorState from '../../components/ui/ErrorState';
import { useToast } from '../../context/ToastContext';

export default function AdminNotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { showToast } = useToast();

  const loadNotifications = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchAdminNotifications(false);
      setNotifications(data.notifications);
      setUnreadCount(data.unreadCount);
    } catch (err) {
      setError(err.message || 'Unable to load notifications.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  const handleMarkRead = async (id) => {
    try {
      await markNotificationRead(id);
      await loadNotifications();
    } catch (err) {
      showToast({ title: err.message || 'Could not update notification', variant: 'error' });
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await markAllNotificationsRead();
      showToast({ title: 'All notifications marked as read', variant: 'success' });
      await loadNotifications();
    } catch (err) {
      showToast({ title: err.message || 'Could not update notifications', variant: 'error' });
    }
  };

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
          <Button variant="secondary" size="sm" onClick={handleMarkAllRead}>
            <Check className="h-3.5 w-3.5" />
            Mark All Read
          </Button>
        )}
      </div>

      {loading ? (
        <LoadingSpinner label="Loading notifications..." />
      ) : error ? (
        <ErrorState description={error} onRetry={loadNotifications} />
      ) : notifications.length === 0 ? (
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
                    plain
                    tone={
                      n.type === 'OUT_OF_STOCK'
                        ? 'danger'
                        : n.type === 'LOW_STOCK'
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
                  onClick={() => handleMarkRead(n.id)}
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
