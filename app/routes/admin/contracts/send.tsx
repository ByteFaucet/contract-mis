import { ActionFunction, LoaderFunction, redirect } from 'remix';
import { sendMail } from '~/services/mail.server';
import { sendSMS } from '~/services/sms.service';

export const action: ActionFunction = async ({ request }) => {
  const form = await request.formData();

  const { __action, email, phone, content } = Object.fromEntries(
    form.entries()
  );

  switch (__action) {
    case 'sendEmail':
      await sendMail({
        to: email as string,
        from: 'office@contract-mis.com',
        subject: 'Contract Expiration Mail',
        text: content as string,
      });
      break;
    case 'sendSMS':
      await sendSMS({
        text: content as string,
        to: phone as string,
      });
      break;
    default:
      break;
  }
  return redirect('/admin/contracts');
};

export const loader: LoaderFunction = () => redirect('/admin/contracts');
