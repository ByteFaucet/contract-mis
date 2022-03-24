// session
import { notificationSession } from '~/server/services/session.server';

type NotificationProps = {
  title: string;
  type: 'info' | 'error' | 'success' | 'warn';
  message?: string;
};

async function getNotifySession(request: Request) {
  let notifySession = await notificationSession.getSession(
    request.headers.get('Cookie')
  );

  function notify(notification: NotificationProps) {
    notifySession.flash('__notification__', {
      ...notification,
      message: notification.message ?? '',
    });
  }

  async function commit() {
    return await notificationSession.commitSession(notifySession);
  }

  return { notify, commit };
}

export { getNotifySession };
