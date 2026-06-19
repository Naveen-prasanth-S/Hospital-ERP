import { useDB } from '../../db/DBContext';

/**
 * useNotificationsController
 * MVC Controller hook for the Notifications / Urgent Message Inbox module.
 * Exposes notification data and resolve handler for use in NotificationsView.jsx.
 */
export function useNotificationsController() {
  const { notifications, setNotifications } = useDB();

  const handleResolveAlert = (id) => {
    setNotifications(notifications.map(not =>
      not.id === id ? { ...not, resolved: true } : not
    ));
  };

  const unresolvedCount = notifications.filter(n => !n.resolved).length;
  const dangerCount = notifications.filter(n => !n.resolved && n.type === 'danger').length;
  const warningCount = notifications.filter(n => !n.resolved && n.type === 'warning').length;

  return {
    notifications,
    handleResolveAlert,
    unresolvedCount,
    dangerCount,
    warningCount
  };
}
