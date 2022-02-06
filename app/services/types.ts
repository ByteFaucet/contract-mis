export type OutputType = 'email' | 'sms';
export type FlowType = 'apg' | 'pbg' | 'eot' | 'insurance' | 'workSchedule';
export type TemplateType = 'bank' | 'contractor' | 'insurance';

export type KeyOfContext = `${OutputType}-${FlowType}-${TemplateType}`;

export interface EmailAbgBankContext extends Record<KeyOfContext, {}> {
  // (note): this is just the demo
  'email-bank-apg': {
    bankName: string;
    no: string;
  };
  'email-bank-pbg': {
    pbgBankName: string;
    pbgNo: string;
  };

  'email-bank-workSchedule': {
    workScheduleBankName: string;
    contractNo: string;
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
