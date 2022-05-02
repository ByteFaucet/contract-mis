import { json } from "@remix-run/node";
import { getNotifySession } from '~/client/shared/utils/notification.server';
import { db } from '~/server/db/index.server';
import { generatedHtmlToPdf } from '~/server/scheduling/generators/pdf';
import * as Transport from '~/server/scheduling/transports';

async function withEventId(officeId: string, eventId: string) {
  let event = await db.events.findFirst({
    where: {
      id: eventId,
      officeId,
    },
  });

  return {
    oldEvent: event,
    isRetryableEvent: event && event.status === 'FAILED',
    delivered: async () => {
      await db.events.update({
        where: {
          id: eventId,
        },
        data: {
          status: 'DELIVERED',
        },
      });
    },
    failed: async () => {
      await db.events.update({
        where: {
          id: eventId,
        },
        data: {
          status: 'FAILED',
        },
      });
    },
    pending: async () => {
      await db.events.update({
        where: {
          id: eventId,
        },
        data: {
          status: 'PENDING',
        },
      });
    },
  };
}

async function retryFailedEvent(officeId: string, eventId: string) {
  let event = await withEventId(officeId, eventId);

  // (todo): valuable error for indicating that this event is not retryable.
  if (!event.isRetryableEvent || event.oldEvent === null)
    throw new Error('[Unretryable event retry request]');

  try {
    await event.pending();
    let { to, sentTemplate, templateType } = event.oldEvent;

    switch (templateType) {
      case 'EMAIL':
        let pdf = await generatedHtmlToPdf({ html: sentTemplate });
        let [receiver, ...cc] = to.split(';');

        await Transport.sendMail({
          from: 'noreply.ido.alerts@gmail.com',
          subject: 'IDO Office Contract Alert',
          text: '',
          to: receiver,
          cc: cc.join('\n'),
          attachments: [
            {
              filename: 'IDO Alert Document',
              content: pdf,
            },
          ],
        });
        break;

      case 'SMS':
        await Transport.sendSMS({
          text: sentTemplate,
          to,
        });
        break;
    }

    await event.delivered();
  } catch (error) {
    await event.failed();
    console.log('[Error Failed Executing event]');
    throw error;
  }
}

export async function handleRetryFailedEvent(
  request: Request,
  payload: { id: string; officeId: string }
) {
  let notification = await getNotifySession(request);

  try {
    await retryFailedEvent(payload.officeId, payload.id);
    notification.notify({
      title: `Retry Successful`,
      type: 'success',
      message: 'Invoice event was successfully executed',
    });
  } catch (error) {
    console.log(error);
    console.log('Error handling retrying event: ', error);
    notification.notify({
      title: 'Retry failed',
      type: 'error',
      message: 'Invoice event was execution failed.',
    });
  } finally {
    return json(
      { ok: true },
      {
        headers: {
          'Set-Cookie': await notification.commit(),
        },
      }
    );
  }
}
