import * as z from 'zod';
import { zfd } from 'zod-form-data';
import { zContract } from '../utils/zod-contract';

const newPaymentSchema = zfd.formData({
  amount: zContract.amount({ message: 'Amount is required' }),
  paymentMode: z.enum(['DEFAULT_PAYMENT', 'DRAFT_PAYMENT']),
  // hidden fields
  contractId: z.string(),
  apgId: z.string(),

  _action: z.literal('createPayment'),
});

const updatePaymentSchema = zfd.formData({
  amount: zContract.amount({ message: 'Amount is required' }),
  paymentMode: z.enum(['DEFAULT_PAYMENT', 'DRAFT_PAYMENT']),
  // hidden fields
  id: z.string(),
  contractId: z.string(),
  apgId: z.string(),

  _action: z.literal('updatePayment'),
});

export type CreatePaymentSchema = z.infer<typeof newPaymentSchema>;
export type UpdatePaymentScehma = z.infer<typeof updatePaymentSchema>;

export { newPaymentSchema, updatePaymentSchema };
