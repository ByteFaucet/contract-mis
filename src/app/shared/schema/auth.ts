import * as z from 'zod';
import { zfd } from 'zod-form-data';
import { zContract } from '~/shared/utils/zod-contract';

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

export type RegisterSchema = z.infer<typeof registerSchema>;
export type LoginSchema = z.infer<typeof loginSchema>;

export { registerSchema, loginSchema };
