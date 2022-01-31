import * as z from 'zod';

const registerSchema = z
  .object({
    email: z
      .string()
      .nonempty({ message: 'Email is required' })
      .email({ message: 'Please provide proper email' }),
    province: z.string().optional(),
    municipality: z.string(),
    ward: z.string().nonempty({ message: 'Ward is required' }),
    district: z.string().nonempty({ message: 'District is required' }),
    lastName: z.string().nonempty({ message: 'Last name is required' }),
    firstName: z.string().nonempty({ message: 'First name is required' }),
    officeName: z.string().nonempty({ message: 'Office name is required' }),
    password: z.string().nonempty({ message: 'Password is required' }).min(8),
    confirmPassword: z
      .string()
      .nonempty({ message: 'Confirm Password is required' })
      .min(8),
  })
  .refine((data) => data.confirmPassword === data.password, {
    message: 'Password and confirm password do not match',
    path: ['confirmPassword'],
  });

const loginSchema = z.object({
  email: z
    .string()
    .nonempty({ message: 'Email is required' })
    .email({ message: 'Please provide proper email' }),
  password: z.string().nonempty({ message: 'Password is required' }),
});

export { registerSchema, loginSchema };
