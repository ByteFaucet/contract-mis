// third party
import * as z from 'zod';
import { zfd } from 'zod-form-data';

// utils
import { zContract } from '~/shared/utils/zod-contract';

const CONTRACT_SCHEMA = {
  // basic information
  contractNo: z.string({ required_error: 'Contract Number is required' }),
  amount: zContract.amount({ message: 'Amount is required' }),
  intendedCompletionDate: zContract.date({
    message: 'Intended completion date is required',
  }),
  projectName: z.string({ required_error: 'Project Name is required' }),
  projectLocation: z.string({
    required_error: "Project's location is required",
  }),
  // contractor information
  contractorName: z.string({
    required_error: 'Contractor Name is required',
  }),
  contractorAddress: z.string({
    required_error: 'Contractor Address is required',
  }),
  projectLife: z.enum(['MULTI_YEAR', 'SINGLE_YEAR', 'UNDETERMINED']),

  contractorPhone: z.string().refine(
    (data) => {
      if (typeof data === 'string') {
        try {
          let parsed = data.split('\n').filter((phone) => phone.length !== 0);

          parsed.forEach((phone) => {
            zContract.mobile({ message: 'Required' }).parse(phone);
          });
          return parsed.join('\n');
        } catch (error) {}
      }
    },
    {
      message: 'All data must be an valid nepali mobile number',
    }
  ),

  contractorEmail: z
    .string()
    .refine(
      (data) => {
        if (data === '') return true;
        if (typeof data === 'string') {
          try {
            let parsed = data
              .split('\n')
              .filter((email) => email.trim().length);

            parsed.forEach((email) => z.string().email().parse(email));
            return parsed.join('\n');
          } catch (error) {}
        }
      },
      {
        message: 'All data must be an email',
      }
    )
    .optional(),

  // pbg Information
  pbgNo: z
    .string({
      required_error: 'PBG Number is required',
    })
    .optional(),
  pbgDescription: z
    .string({
      required_error: 'PBG Description is required',
    })
    .optional(),
  pbgAmount: zContract.amount({ message: 'Amount is required' }).optional(),
  pbgCompletionDate: zContract
    .date({ message: 'Completion date is required' })
    .optional(),
  pbgIssuedDate: zContract
    .date({ message: 'Issued date is required' })
    .optional(),
  pbgBankName: z
    .string({
      required_error: 'Bank Name is required',
    })
    .optional(),
  pbgBankEmail: zContract.email({ message: 'Must be an email' }).optional(),

  // insurance Information
  contractInsuranceNo: z
    .string({})
    .nonempty({ message: 'Insurance No is required' })
    .optional(),
  contractInsuranceCompanyName: z
    .string({
      required_error: 'Insurance Company Name is required',
    })
    .optional(),
  contractInsuranceCompanyEmail: zContract
    .email({
      message: 'Must be a valid email',
    })
    .optional(),
  contractInsuranceAmount: zContract
    .amount({ message: 'Amount is required' })
    .optional(),
  contractInsuranceIssuedDate: zContract
    .date({
      message: 'Issued date is required',
    })
    .optional(),
  contractInsuranceCompletionDate: zContract
    .date({
      message: 'Completion date is required',
    })
    .optional(),
  contractInsuranceDescription: zfd.text().optional(),

  laborInsuranceNo: z
    .string({})
    .nonempty({ message: 'Insurance No is required' })
    .optional(),
  laborInsuranceCompanyName: z
    .string({
      required_error: 'Insurance Company Name is required',
    })
    .optional(),
  laborInsuranceCompanyEmail: zContract
    .email({
      message: 'Must be a valid email',
    })
    .optional(),
  laborInsuranceAmount: zContract
    .amount({ message: 'Amount is required' })
    .optional(),
  laborInsuranceIssuedDate: zContract
    .date({
      message: 'Issued date is required',
    })
    .optional(),
  laborInsuranceCompletionDate: zContract
    .date({
      message: 'Completion date is required',
    })
    .optional(),
  laborInsuranceDescription: zfd.text().optional(),

  // work schedule information
  workScheduleStart: zContract
    .date({
      message: 'Work schedule start must be a valid date',
    })
    .optional(),
  workScheduleEnd: zContract
    .date({
      message: 'Work schedule end must be a valid date',
    })
    .optional(),
  workFineAmount: zContract
    .amount({
      message: 'Work Schedule fine amount is required',
    })
    .optional(),
  workScheduleBankName: z
    .string({
      required_error: 'Work schedule bank name is required',
    })
    .optional(),
  workScheduleBankEmail: zContract
    .email({ message: 'Must be an email' })
    .optional(),
  workScheduleImage: z.string().optional(),
};

// Contract
const newContractSchema = zfd.formData({
  ...CONTRACT_SCHEMA,

  // hidden inputs
  userId: z.string().optional(),
  officeId: z.string().optional(),

  // for the form work properly
  _action: z.literal('createContract'),
});

const editContractSchema = zfd.formData({
  ...CONTRACT_SCHEMA,

  // hidden inputs
  id: z.string().optional(),
  userId: z.string().optional(),
  officeId: z.string().optional(),

  // for the form work properly
  _action: z.literal('editContract'),
});

// Advanced Payment Guarantees
const APG_SCHEMA = {
  no: z.string({ required_error: 'APG Number is required' }),
  description: z.string().optional(),
  amount: zContract.amount({ message: 'Amount is required' }),
  completionDate: zContract.date({ message: 'Completion date is required' }),
  issuedDate: zContract.date({ message: 'Issued date is required' }),
  bankName: z.string({
    required_error: 'APG bank name is required',
  }),
  bankEmail: zContract.email({ message: 'Must be an email' }),
};

const newAPGSchema = zfd.formData({
  ...APG_SCHEMA,

  // hidden fields
  contractId: z.string().optional(),
  officeId: z.string().optional(),

  // for the form work properly
  _action: z.literal('createAPG'),
});
const editAPGSchema = zfd.formData({
  ...APG_SCHEMA,

  // hidden fields
  id: z.string().optional(),
  contractId: z.string().optional(),
  officeId: z.string().optional(),

  // for the form work properly
  _action: z.literal('editAPG'),
});

const filterSchema = z.object({
  global: z.enum(['project closed', 'project opened']).optional(),
  flow: z.enum(['apg', 'pbg', 'eot', 'insurance', 'workSchedule']).optional(),
  status: z.enum(['on time', 'about to expire', 'expired']).optional(),
  projectLife: z.enum(['MULTI_YEAR', 'SINGLE_YEAR', 'UNDETERMINED']).optional(),
});

// types
export type ContractFilterSchema = z.infer<typeof filterSchema>;
export type CreateAPGValidationSchema = z.infer<typeof newAPGSchema>;
export type EditAPGValidationSchema = z.infer<typeof editAPGSchema>;
export type CreateContractValidationSchema = z.infer<typeof newContractSchema>;
export type EditContractValidationSchema = z.infer<typeof editContractSchema>;

export {
  newContractSchema,
  editContractSchema,
  newAPGSchema,
  editAPGSchema,
  filterSchema,
};
