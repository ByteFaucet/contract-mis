// third-party
import JSCookies from 'js-cookie';

// design-system
import { useDidUpdate } from '@mantine/hooks';
import { useNotifications } from '@mantine/notifications';
import {
  InfoCircledIcon,
  CheckCircledIcon,
  CrossCircledIcon,
  ExclamationTriangleIcon,
} from '@radix-ui/react-icons';
import { useEffect } from 'react';

type NotificationMessage = {
  title: string;
  type: 'success' | 'info' | 'error' | 'warn';
  message: string;
};
type FlashNotificationProps = {
  notification?: NotificationMessage;
};

const TypeColorMap = {
  success: 'green',
  error: 'red',
  warn: 'yellow',
  info: 'blue',
};

const TypeIconMap = {
  success: CheckCircledIcon,
  error: CrossCircledIcon,
  warn: ExclamationTriangleIcon,
  info: InfoCircledIcon,
};

function mapTypeToProps({ type }: Pick<NotificationMessage, 'type'>) {
  const Component = TypeIconMap[type];
  return {
    icon: <Component />,
    color: TypeColorMap[type],
  };
}

export function FlashNotificationProvider({
  notification,
}: FlashNotificationProps) {
  // handles the notificaiton system, and the flash notification
  const notificationHandler = useNotifications();

  // (note): Only need to show notification after the mounting step
  useDidUpdate(() => {
    if (notificationHandler.queue.length > 3) {
      notificationHandler.clean();
    }

    if (!notification) return;

    const { type, ...rest } = notification;

    notificationHandler.showNotification({
      autoClose: true,
      disallowClose: true,
      ...rest,
      ...mapTypeToProps({ type }),
    });

    // delete the cookie
    // (note): Removing just a temporary way.
    () => {
      JSCookies.remove('__notify');
    };
  }, [notification]);

  // just an thought to show the notification
  // can show banner for conditions where javascript
  // is not properly loaded (only-for-ux-reasons)
  // return (
  //   <>
  //     <noscript>
  //       <section className='h-12 w-full bg-red-800 fixed top-0'></section>
  //     </noscript>
  //     {children}
  //   </>
  // );

  return null;
}
