// third-party
import { FieldError } from 'react-hook-form';

const NEPALI_NUMBERS = ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९'];

function toFormData(values: Record<string, any>): FormData {
  return Object.keys(values).reduce((acc, key) => {
    if (values[key] === undefined) return acc;

    acc.append(key, values[key]);
    return acc;
  }, new FormData());
}

function toJson(form: FormData): Record<string, any> {
  return Object.fromEntries(
    Object.entries(form).filter(([key, value]) => {
      return value !== 'undefined';
    })
  );
}

function mapErrorToMessage(formErrors: Record<string, FieldError | undefined>) {
  return Object.keys(formErrors).reduce((acc, key) => {
    if (formErrors?.[key]) {
      acc[key] = formErrors[key]?.message ?? '';
    }
    return acc;
  }, {} as Record<string, string>);
}

function groupContractForUi({ contract }: { contract: TContractDetails }) {
  let {
    pbgAmount,
    pbgBankEmail,
    pbgBankName,
    pbgCompletionDate,
    pbgDescription,
    pbgIssuedDate,
    projectLocation,
    projectName,
    pbgNo,
    advancedPaymentGuarantees,
    amount,
    contractNo,
    contractorAddress,
    contractorEmail,
    contractorName,
    contractorPhone,
    intendedCompletionDate,
    isContractClosed,
    contractInsuranceAmount,
    contractInsuranceCompanyName,
    contractInsuranceCompanyEmail,
    contractInsuranceCompletionDate,
    contractInsuranceDescription,
    contractInsuranceIssuedDate,
    laborInsuranceNo,
    laborInsuranceAmount,
    laborInsuranceCompanyName,
    laborInsuranceCompanyEmail,
    laborInsuranceCompletionDate,
    laborInsuranceDescription,
    laborInsuranceIssuedDate,
    workScheduleBankEmail,
    workScheduleBankName,
    workScheduleEnd,
    workScheduleStart,
    workFineAmount,
    workScheduleImage,
    contractInsuranceNo,
    projectLife,
    relatedDocuments,
    id,
  } = Object.fromEntries(
    Object.entries(contract).map(([key, value]) => {
      if (value === null) return [key, undefined];
      return [key, value];
    })
  ) as TContractDetails;


  // group related documents
  const pbgDocs = relatedDocuments.filter((doc) => doc.type === 'PBG_DOC')
  const workScheduleDocs = relatedDocuments.filter((doc) => doc.type === 'WORK_SCHEDULE_DOC')
  const insuranceDocs = relatedDocuments.filter(doc => doc.type === 'INSURANCE_DOC')

  return {
    pbg: {
      pbgAmount,
      pbgBankEmail,
      pbgBankName,
      pbgCompletionDate,
      pbgDescription: pbgDescription ?? undefined,
      pbgIssuedDate,
      pbgNo,
      pbgDocs,
      contractId: id,
    },
    basic: {
      amount,
      contractNo,
      contractorAddress,
      contractorEmail,
      contractorName,
      contractorPhone,
      intendedCompletionDate,
      isContractClosed,
      projectLocation,
      projectName,
      projectLife,
      contractId: id,

    },
    insuranceAndWorkSchedule: {
      contractInsuranceAmount,
      contractInsuranceCompanyName,
      contractInsuranceCompletionDate,
      contractInsuranceDescription: contractInsuranceDescription ?? undefined,
      contractInsuranceIssuedDate,
      workScheduleBankEmail,
      workScheduleBankName,
      workScheduleEnd,
      workScheduleStart,
      workFineAmount,
      contractInsuranceCompanyEmail,
      contractInsuranceNo,
      laborInsuranceNo,
      laborInsuranceAmount,
      laborInsuranceCompanyName,
      laborInsuranceCompanyEmail,
      laborInsuranceCompletionDate,
      laborInsuranceDescription: laborInsuranceDescription ?? undefined,
      laborInsuranceIssuedDate,
      workScheduleImage: workScheduleImage ?? undefined,
      workScheduleDocs,
      insuranceDocs,
      contractId: id,
    },
    advancedPaymentGuarantees,
  };
}

function toNepaliNumberString(input: string): string {
  const isNum = new RegExp(/[0-9]/);
  return input
    .split('')
    .map((char) => {
      if (!isNum.test(char)) return char;
      return NEPALI_NUMBERS[Number(char)];
    })
    .join('');
}

export {
  toJson,
  toFormData,
  mapErrorToMessage,
  groupContractForUi,
  toNepaliNumberString,
};
