import { json, redirect } from "@remix-run/node";
import { getNotifySession } from '~/client/shared/utils/notification.server';
import { db } from '~/server/db/index.server';
import { sign, verify } from '~/server/services/jwt';
import * as Transport from '~/server/scheduling/transports';
import { hashPassword } from '../crypto';
import { JwtPayload } from 'jsonwebtoken';

function validateToken(token: string) {
  return verify(token);
}

async function resetPassword(
  request: Request,
  payload: { token: string; password: string }
) {
  let notification = await getNotifySession(request);

  try {
    let decodedToken = validateToken(payload.token) as unknown as {
      officeId: string;
      email: string;
      id: string;
    };
    let password = hashPassword(payload.password);

    await db.user.update({
      where: {
        id: decodedToken.id,
      },
      data: {
        password,
      },
    });

    notification.notify({
      title: 'Password changed successfully',
      type: 'success',
      message: 'Password has been changed.',
    });

    return redirect('/auth/login', {
      headers: {
        'Set-Cookie': await notification.commit(),
      },
    });
  } catch (error) {
    notification.notify({
      title: 'Invalid Reset Request',
      type: 'error',
      message: 'Request is either expired or invalid. Please try again',
    });

    return redirect('/auth/reset', {
      headers: {
        'Set-Cookie': await notification.commit(),
      },
    });
  }
}

async function initiateResetPassword(
  request: Request,
  payload: { email: string },
  origin: string
) {
  let notification = await getNotifySession(request);
  try {
    let user = await db.user.findUnique({
      where: {
        email: payload.email,
      },
      rejectOnNotFound: () => {
        throw new Error('User not found');
      },
    });

    let resetPasswordToken = sign(
      {
        officeId: user.officeId,
        id: user.id,
        email: user.email,
      },
      '30m'
    );

    await Transport.sendMail({
      from: 'noreply.ido.alerts@gmail.com',
      subject: 'Reset Password Request',
      to: user.email,
      text: `
      Please follow the following link to reset your password for Contract Management Information System.
      Link: ${origin}/auth/reset?token=${resetPasswordToken}

      Above link will expire in 30 minutes.
      `
        .split('\n')
        .map((s) => s.trim())
        .join('\n'),
      attachments: [],
    });

    notification.notify({
      title: 'Reset Password Email Sent!',
      type: 'success',
      message: 'Please check your inbox to continue',
    });
  } catch (error) {
    let message = 'Unable to initiate reset password.';
    if (error instanceof Error) {
      message = error.message;
    }

    notification.notify({
      title: 'Initiate Reset Password Failed.',
      type: 'error',
      message,
    });
  } finally {
    return json(null, {
      headers: {
        'Set-Cookie': await notification.commit(),
      },
    });
  }
}

export { resetPassword, initiateResetPassword, validateToken };
