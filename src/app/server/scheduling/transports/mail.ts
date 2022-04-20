import nodemailer from 'nodemailer';
import smtpTransport from 'nodemailer-smtp-transport';
import type Mail from 'nodemailer/lib/mailer';
import { CONFIG } from '~/shared/config';

const transporter = nodemailer.createTransport(
  smtpTransport({
    service: 'gmail',
    host: 'smtp.gmail.com',
    auth: {
      user: CONFIG.EMAIL.user,
      pass: CONFIG.EMAIL.password,
    },
  })
);

type SendMailProps = {
  from: string;
  to: string;
  subject: string;
  text: string;
  html?: string;
  cc?: string | null;
  attachments: Mail.Attachment[];
};

export async function sendMail(props: SendMailProps) {
  const { from, to, subject, attachments, html, text } = props;

  if (process.env.MOCK === 'enabled') {
    console.log({
      type: 'EMAIL',
      from,
      to: to.split('\n'),
      subject,
      html: '<too-long-to-display>',
      text,
      cc: props?.cc?.split('\n') ?? [],
      attachments: attachments.map((attachment) => {
        return {
          contentType: 'application/pdf',
          ...attachment,
        };
      }),
    });
    return;
  }

  await transporter.sendMail({
    from,
    to: to.split('\n'),
    subject,
    html,
    text,
    cc: props?.cc?.split('\n') ?? [],
    attachments: attachments.map((attachment) => {
      return {
        contentType: 'application/pdf',
        ...attachment,
      };
    }),
  });
}
