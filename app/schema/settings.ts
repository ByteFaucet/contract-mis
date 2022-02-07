import * as z from 'zod';

import { zContract } from '~/utils/zod-contract';
import { zfd } from 'zod-form-data';

const officeUpdateSchema = zfd.formData({
  name: z.string({ required_error: 'Required' }).nonempty(),
  province: z.string({ required_error: 'Required' }).nonempty(),
  district: z.string({ required_error: 'Required' }).nonempty(),
  ward: z.string({ required_error: 'Required' }).nonempty(),
  municipality: z.string({ required_error: 'Required' }).nonempty(),
  officePaSha: z.string({ required_error: 'Required' }).nonempty(),
  postOfficeHead: z.string({ required_error: 'Required' }).nonempty(),
  phoneNumber: zContract.mobile({ message: 'Must be valid nepali mobile' }),
  bankAccountNumber: z
    .string()
    .nonempty({ message: 'Please provide bank account number for office' }),
  keyPersonEmails: z.custom(
    (data) => {
      console.log({ data });
      if (typeof data === 'string') {
        try {
          let parsed = data.split('\n').filter((email) => email.length !== 0);

          parsed.forEach((email) => {
            z.string({ required_error: 'Required' }).email().parse(email);
          });
          return parsed.join('\n');
        } catch (error) {}
      }
    },
    {
      message: 'All data must be an email',
    }
  ),
  officeHead: z.string({ required_error: 'Required' }).nonempty(),

  // hidden
  id: z.string().optional(),
  _action: z.literal('updateOfficeInformation'),
});

export type OfficeUpdateSchemaProps = z.infer<typeof officeUpdateSchema>;

export { officeUpdateSchema };
