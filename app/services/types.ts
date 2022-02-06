export type OutputType = 'email' | 'sms';
export type FlowType = 'apg' | 'pbg' | 'eot' | 'insurance' | 'workSchedule';
export type TemplateType = 'bank' | 'contractor' | 'insurance';

export type KeyOfContext = `${OutputType}-${TemplateType}-${FlowType}`;

export interface EmailAbgBankContext extends Record<KeyOfContext, {}> {
  // (note): this is just the demo
  'email-bank-apg': {
    bankName: string;
    no: string;
    bankAccountNumber: string;
  };
  'email-bank-pbg': {
    pbgBankName: string;
    pbgNo: string;
    bankAccountNumber: string;
  };

  'email-bank-workSchedule': {
    workScheduleBankName: string;
    contractNo: string;
    bankAccountNumber: string;
    projectName: string;
  };

  'email-contractor-apg': {
    contractorName: string;
    contractNo: string;
    projectName: string;
    no: string;
  };

  'email-contractor-eot': {
    contractorName: string;
    contractNo: string;
    projectName: string;
  };

  'email-contractor-insurance': {
    contractorName: string;
    contractNo: string;
  };

  'email-contractor-pbg': {
    contractorName: string;
    contractNo: string;
    projectName: string;
    pbgNo: string;
  };

  'email-contractor-workSchedule': {
    contractorName: string;
    contractNo: string;
    projectName: string;
    pbgNo: string;
  };

  'email-insurance-insurance': {
    insuranceCompanyName: string;
  };
  'sms-contractor-apg': {
    projectName: string;
    no: string;
    remainingDays: string;
  };
  'sms-contractor-eot': {
    projectName: string;
    contractNo: string;
    remainingDays: string;
  };
  'sms-contractor-insurance': {
    projectName: string;
    insuranceNo: string;
    remainingDays: string;
  };
  'sms-contractor-pbg': {
    projectName: string;
    pbgNo: string;
    remainingDays: string;
  };
  'sms-contractor-workSchedule': {
    projectName: string;
    remainingDays: string;
  };
}

// Overall Dynamic Fields

// // date should be added in nepali
// province: string;
// district: string;
// phoneNumber: string;
// officePaSha: string;
// officeHead: string;

// date -> nepali
// officeStamp: string;
// officeHeadSign: string;
// postOfficeHead: string;
