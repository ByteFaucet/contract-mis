import nodemailer from 'nodemailer';
import smtpTransport from 'nodemailer-smtp-transport';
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
  cc?: string;
};

export async function sendMail(props: SendMailProps) {
  const { from, to, subject, text } = props;
  await transporter.sendMail({
    from,
    to,
    subject,
    attachments: [
      {
        filename: 'IDO_Notice.pdf',
        contentType: 'application/pdf',
        content: Buffer.from(''),
      },
    ],
  });
}
