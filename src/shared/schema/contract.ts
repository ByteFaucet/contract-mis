// third party
import * as z from 'zod';
import { zfd } from 'zod-form-data';

// utils
import { zContract } from '~/shared/utils/zod-contract';

const CONTRACT_SCHEMA = {
  // basic information
  contractNo: z
    .string({ required_error: 'Contract Number is required' })
    .nonempty(),
  amount: zContract.amount({ message: 'Amount is required' }),
  intendedCompletionDate: zContract.date({
    message: 'Intended completion date is required',
  }),
  projectName: z
    .string({ required_error: 'Project Name is required' })
    .nonempty(),
  projectLocation: z
    .string({
      required_error: "Project's location is required",
    })
    .nonempty(),

  // contractor information
  contractorName: z
    .string({
      required_error: 'Contractor Name is required',
    })
    .nonempty(),
  contractorAddress: z
    .string({
      required_error: 'Contractor Address is required',
    })
    .nonempty(),
  contractorPhone: zContract.mobile({
    message: 'Contractor phone number is required',
  }),
  contractorEmail: zContract.email({ message: 'Must be an email' }),

  // pbg Information
  pbgNo: z
    .string({
      required_error: 'PBG Number is required',
    })
    .nonempty(),
  pbgDescription: z
    .string({
      required_error: 'PBG Description is required',
    })
    .optional(),
  pbgAmount: zContract.amount({ message: 'Amount is required' }),
  pbgCompletionDate: zContract.date({ message: 'Completion date is required' }),
  pbgIssuedDate: zContract.date({ message: 'Issued date is required' }),
  pbgBankName: z
    .string({
      required_error: 'Bank Name is required',
    })
    .nonempty(),
  pbgBankEmail: zContract.email({ message: 'Must be an email' }),

  // insurance Information
  contractInsuranceNo: z
    .string({})
    .nonempty({ message: 'Insurance No is required' }),
  contractInsuranceCompanyName: z
    .string({
      required_error: 'Insurance Company Name is required',
    })
    .nonempty(),
  contractInsuranceCompanyEmail: zContract.email({
    message: 'Must be a valid email',
  }),
  contractInsuranceAmount: zContract.amount({ message: 'Amount is required' }),
  contractInsuranceIssuedDate: zContract.date({
    message: 'Issued date is required',
  }),
  contractInsuranceCompletionDate: zContract.date({
    message: 'Completion date is required',
  }),
  contractInsuranceDescription: zfd.text().optional(),

  laborInsuranceNo: z
    .string({})
    .nonempty({ message: 'Insurance No is required' }),
  laborInsuranceCompanyName: z
    .string({
      required_error: 'Insurance Company Name is required',
    })
    .nonempty(),
  laborInsuranceCompanyEmail: zContract.email({
    message: 'Must be a valid email',
  }),
  laborInsuranceAmount: zContract.amount({ message: 'Amount is required' }),
  laborInsuranceIssuedDate: zContract.date({
    message: 'Issued date is required',
  }),
  laborInsuranceCompletionDate: zContract.date({
    message: 'Completion date is required',
  }),
  laborInsuranceDescription: zfd.text().optional(),

  // work schedule information
  workScheduleStart: zContract.date({
    message: 'Work schedule start must be a valid date',
  }),
  workScheduleEnd: zContract.date({
    message: 'Work schedule end must be a valid date',
  }),
  workFineAmount: zContract.amount({
    message: 'Work Schedule fine amount is required',
  }),
  workScheduleBankName: z
    .string({
      required_error: 'Work schedule bank name is required',
    })
    .nonempty(),
  workScheduleBankEmail: zContract.email({ message: 'Must be an email' }),
  workScheduleImage: zfd.text().optional(),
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
  no: z.string({ required_error: 'APG Number is required' }).nonempty(),
  description: z.string().optional(),
  amount: zContract.amount({ message: 'Amount is required' }),
  completionDate: zContract.date({ message: 'Completion date is required' }),
  issuedDate: zContract.date({ message: 'Issued date is required' }),
  bankName: z
    .string({
      required_error: 'APG bank name is required',
    })
    .nonempty(),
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
