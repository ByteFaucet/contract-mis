export type OutputType = 'email' | 'sms';
export type FlowType = 'apg' | 'pbg' | 'eot' | 'insurance' | 'workSchedule';
export type TemplateType = 'bank' | 'contractor' | 'insurance';

export type KeyOfContext = `${OutputType}-${FlowType}-${TemplateType}`;

interface EmailAbgBankContext extends Record<KeyOfContext, {}> {
  // (note): this is just the demo
  'email-apg-insurance': {
    name: string;
    policyNumber: number;
  };
  'email-apg-contractor': {
    bankName: string;
  };
  'sms-eot-contractor': {
    contractNo: string;
    remainingDays: string;
  };
}
