import * as z from 'zod';
import { zfd } from 'zod-form-data';

const registerSchema = zfd
  .formData({
    email: z
      .string()
      .nonempty({ message: 'Email is required' })
      .email({ message: 'Please provide proper email' }),
    province: z.string().nonempty({ message: 'Office Province is required' }),
    municipality: z
      .string()
      .nonempty({ message: 'Office Municipality is required' }),
    ward: z.string().nonempty({ message: 'Ward is required' }),
    district: z.string().nonempty({ message: 'District is required' }),
    name: z.string().nonempty({ message: 'Name is required' }),
    officeName: z.string().nonempty({ message: 'Office name is required' }),
    password: z.string().nonempty({ message: 'Password is required' }).min(8),
    confirmPassword: z
      .string()
      .nonempty({ message: 'Confirm Password is required' })
      .min(8),
    phoneNumber: z
      .string()
      .nonempty({ message: 'Office Phonenumber is required' }),
    officePaSha: z
      .string()
      .nonempty({ message: 'Office Pa Sha Number is required' }),
    officeHead: z
      .string()
      .nonempty({ message: 'Office head name is required' }),
    postOfficeHead: z
      .string()
      .nonempty({ message: 'Office head post is required' }),
    officeHeadSign: z
      .string()
      .nonempty({ message: 'Please add the cloudinary url ' })
      .url(),
    bankAccountNumber: z
      .string()
      .nonempty({ message: 'Please provide bank account number for office' }),
    officeStamp: z
      .string()
      .nonempty({ message: 'Please add the cloudinary url ' })
      .url(),
    letterHeadTitle: z
      .string()
      .nonempty({
        message: 'Please add the office letter head title (smaller)',
      })
      .url(),
    letterHeadSubtitle: z
      .string()
      .nonempty({
        message: 'Please add the office letter head subtitle (large) ',
      })
      .url(),
  })
  .refine((data) => data.confirmPassword === data.password, {
    message: 'Password and confirm password do not match',
    path: ['confirmPassword'],
  });

const loginSchema = zfd.formData({
  email: z
    .string()
    .nonempty({ message: 'Email is required' })
    .email({ message: 'Please provide proper email' }),
  password: z.string().nonempty({ message: 'Password is required' }),
});

const initiateResetPasswordSchema = zfd.formData({
  email: z
    .string()
    .nonempty({ message: 'Email is required' })
    .email({ message: 'Please provide proper email' }),

  _action: z.literal('initiateResetPassword'),
});

const resetPaswordSchema = zfd
  .formData({
    token: z.string().nonempty({ message: 'Invalid Token Request' }),
    password: z.string().nonempty({ message: 'Password is required' }).min(8),
    confirmPassword: z
      .string()
      .nonempty({ message: 'Confirm Password is required' })
      .min(8),
    _action: z.literal('resetPassword'),
  })
  .refine((data) => data.confirmPassword === data.password, {
    message: 'Password and confirm password do not match',
    path: ['confirmPassword'],
  });

export type RegisterSchema = z.infer<typeof registerSchema>;
export type LoginSchema = z.infer<typeof loginSchema>;
export type InitiatePasswordSchema = z.infer<
  typeof initiateResetPasswordSchema
>;
export type ResetPasswordSchema = z.infer<typeof resetPaswordSchema>;

export {
  registerSchema,
  loginSchema,
  initiateResetPasswordSchema,
  resetPaswordSchema,
};
