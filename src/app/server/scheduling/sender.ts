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
};

type SenderProps = {
  flow: BusinessFlow;
  errorMessage: string;
};

export function createSMSSender(smsSenderProps: SenderProps) {
  1;
  return async (props: TransportFlowProps) => {
    let event = await withEvent({
      ...props,
      flow: smsSenderProps.flow,
      templateType: 'SMS',
    });

    try {
      let to = props?.cc
        ? `${props.to},${props.cc.split('\n').join(',')}`
        : `${props.to}`;

      await Transport.sendSMS({
        text: props.template.toString(),
        to,
      });
      console.log('[Transporting SMS]', {
        text: props.template.toString(),
        to,
      });
      await event.delivered();
    } catch (error) {
      console.log(smsSenderProps.errorMessage, error);
      await event.failed();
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
      // (todo): Add different flow with attachment sending email
      // also need cc functionality
      await Transport.sendMail({
        from: '<idoalerts@noreplay.io>',
        subject: 'IDO Office Contract Alert',
        text: '',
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
    }
  };
}
