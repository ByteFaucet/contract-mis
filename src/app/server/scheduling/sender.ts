import { BusinessFlow, EventType } from '@prisma/client';
import * as Transport from './transports';
import { withEvent } from './utils';

type TransportFlowProps = {
  officeId: string;
  template: Buffer;
  raw: string;
  to: string;
  cc?: string | null;
  eventType?: EventType;
  invoiceId?: string;
  subject?: string;
  text?: string;
};

type SenderProps = {
  flow: BusinessFlow;
  errorMessage: string;
};

export function createSMSSender(smsSenderProps: SenderProps) {
  return async (props: TransportFlowProps) => {
    let event = await withEvent({
      ...props,
      flow: smsSenderProps.flow,
      templateType: 'SMS',
    });

    try {
      let to = props?.cc
        ? `${props.to.split('\n').join(',')},${props.cc.split('\n').join(',')}`
        : `${props.to.split('\n').join(',')}`;

      await Transport.sendSMS({
        text: props.template.toString(),
        to,
      });
      await event.delivered();
    } catch (error) {
      console.log(smsSenderProps.errorMessage, error);
      await event.failed();
    } finally {
      return event.id;
    }
  };
}

export function createEmailSender(emailSenderProps: SenderProps) {
  return async (props: TransportFlowProps) => {
    let event = await withEvent({
      ...props,
      flow: emailSenderProps.flow,
      templateType: 'EMAIL',
    });

    try {
      await Transport.sendMail({
        from: 'noreply.ido.alerts@gmail.com',
        subject: props?.subject ?? 'IDO Office Contract Alert',
        text: props.text ?? '',
        to: props.to,
        cc: props.cc,
        attachments: [
          {
            filename: 'IDO Alert Document',
            content: props.template,
          },
        ],
      });
      await event.delivered();
    } catch (error) {
      console.log(emailSenderProps.errorMessage, error);
      await event.failed();
    } finally {
      return event.id;
    }
  };
}
