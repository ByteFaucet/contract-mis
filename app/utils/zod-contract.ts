// third party
import * as z from 'zod';
import { zfd } from 'zod-form-data';

export const zContract = {
  amount: ({ message }: { message: string }) =>
    zfd.numeric(
      z
        .number({ required_error: message })
        .positive({ message: 'Must be positive' })
        .refine((value: number) => value.toFixed(2))
    ),
  date: ({ message }: { message: string }) =>
    zfd.text(
      z
        .custom(
          (value: any) => {
            if (typeof value === 'string') {
              return new Date(value);
            }
            return value;
          },
          {
            message,
          }
        )
        .transform((value) => new Date(value as Date))
    ),
  mobile: ({ message }: { message: string }) =>
    zfd.text(
      z
        .custom(
          (data: any) => {
            const regex = /^98\d{8}$/g;
            if (regex.test(data)) {
              return data;
            }
          },
          { message }
        )
        .transform((value) => `${value}`)
    ),

  email: ({ message }: { message: string }) =>
    zfd.text(
      z
        .string({ required_error: message })
        .email({ message: 'Must be a valid email' })
        .nonempty()
    ),
};
