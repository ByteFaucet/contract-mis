import { redirectBack } from 'remix-utils';
import {
  CreatePaymentSchema,
  UpdatePaymentScehma,
  newPaymentSchema,
  updatePaymentSchema,
} from '~/client/shared/schema/payment';
import { PaymentService } from '../contracts/payments';

import type { TApplicationActionDispatcher } from './types';

const createPayment: TApplicationActionDispatcher<
  CreatePaymentSchema
> = async ({ user, payload, notification, request, form }) => {
  try {
    let { amount, apgId, paymentMode} = newPaymentSchema.parse(form);
    
    await PaymentService.create(
      {
        amount,
        apgId,
        officeId: user.office.id,
        isDraft: paymentMode === 'DRAFT_PAYMENT'
      },
      'ADVANCED_PAYMENT_GUARANTEE'
    );

    notification.notify({
      title: 'Successfully Created',
      type: 'success',
      message: 'Payment has been created',
    });
  } catch (error) {
    console.log('Creating Payment error: ', error);
    notification.notify({
      title: 'Error Creating Payment',
      type: 'error',
      message: 'Payment could not be created',
    });
  } finally {
    return redirectBack(request, {
      fallback: `/admin/contracts/${payload.contractId}`,
      headers: {
        'Set-Cookie': await notification.commit(),
      },
    });
  }
};

const updatePayment: TApplicationActionDispatcher<
  UpdatePaymentScehma
> = async ({ user, payload, notification, request, form }) => {
  try {
    let { amount, apgId, id, paymentMode } = updatePaymentSchema.parse(form);

    await PaymentService.update({
      id,
      amount,
      apgId,
      officeId: user.office.id,
      isDraft: paymentMode === 'DRAFT_PAYMENT'
    });
    notification.notify({
      title: 'Successfully Updated',
      type: 'success',
      message: 'Payment has been updated',
    });
  } catch (error) {
    console.log('Updating Payment error: ', error);
    notification.notify({
      title: 'Error Updating Payment',
      type: 'error',
      message: 'Payment could not be created',
    });
  } finally {
    return redirectBack(request, {
      fallback: `/admin/contracts/${payload.contractId}`,
      headers: {
        'Set-Cookie': await notification.commit(),
      },
    });
  }
};

const deletePayment: TApplicationActionDispatcher<{
  id: string;
  apgId: string;
  contractId: string;
}> = async ({ user, payload, notification, request }) => {
  try {
    await PaymentService.delete({
      id: payload.id,
      apgId: payload.apgId,
      officeId: user.office.id,
    });
    notification.notify({
      title: 'Successfully Deleted',
      type: 'success',
      message: 'Payment has been deleted',
    });
  } catch (error) {
    console.log('Deleting Payment error: ', error);
    notification.notify({
      title: 'Error Deleting Payment',
      type: 'error',
      message: 'Payment could not be deleted',
    });
  } finally {
    return redirectBack(request, {
      fallback: `/admin/contracts/${payload.contractId}`,
      headers: {
        'Set-Cookie': await notification.commit(),
      },
    });
  }
};

// (action dispatchers)
const ACTION_DISPATCHERS: PartialRecord<
  TActions,
  TApplicationActionDispatcher<any>
> = {
  createPayment,
  updatePayment,
  deletePayment,
};

export default ACTION_DISPATCHERS;
