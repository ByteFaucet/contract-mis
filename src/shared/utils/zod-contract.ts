// third party
import * as z from 'zod';
import { ZodError } from 'zod';
import { zfd } from 'zod-form-data';

const MAX_FILE_SIZE = 5 * 1_048_576;
const IMAGE_TYPES = ['image/jpeg', 'image/png'];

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
        .transform((value) => {
          if (value !== null || value !== undefined)
            return new Date(value as Date);
          return undefined;
        })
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
  image: ({ message }: { message: string }) =>
    zfd.file().refine((file) => {
      if (!file)
        throw new ZodError([
          {
            code: 'custom',
            message,
            path: [],
          },
        ]);

      if (file.size > MAX_FILE_SIZE) {
        throw new ZodError([
          {
            code: 'custom',
            message: 'File too big, must be less than 5MB',
            path: [],
          },
        ]);
      }

      if (!IMAGE_TYPES.includes(file.type)) {
        throw new ZodError([
          {
            code: 'custom',
            message: 'Image must be jpeg or png',
            path: [],
          },
        ]);
      }

      return file;
    }),
};
