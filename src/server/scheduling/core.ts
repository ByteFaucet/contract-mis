import { Office, Settings } from '@prisma/client';
import {
  createRenderable,
  generatedHtmlToPdf,
} from '~/server/scheduling/generators/pdf';
import { RendererContenxt } from '~/server/scheduling/generators/types';

function createFlowExceutor<
  T extends TTemplateType,
  F extends TFlow,
  O extends TOutput
>({ output, flow, to }: { output: O; flow: F; to: T }) {
  return async (
    props: RendererContenxt<`${O}-${T}-${F}`>,
    office?: Office & { settings: Settings }
  ) => {
    let renderer = await createRenderable({ output, flow, type: to });
    // (todo): add the sending email and sms within this,
    // so we don't have to repeat the same thing over and over again
    let html = renderer(props, office);
  };
}

// #region (Email Flow Excecutors)
export const eotContractorEmailFlow = createFlowExceutor({
  output: 'email',
  flow: 'eot',
  to: 'contractor',
});
export const pbgContractorEmailFlow = createFlowExceutor({
  output: 'email',
  flow: 'pbg',
  to: 'contractor',
});
export const pbgBankEmailFlow = createFlowExceutor({
  output: 'email',
  to: 'bank',
  flow: 'pbg',
});
export const insuranceContractorEmailFlow = createFlowExceutor({
  output: 'email',
  flow: 'insurance',
  to: 'contractor',
});
export const insuranceToInsuranceEmailFlow = createFlowExceutor({
  output: 'email',
  to: 'insurance',
  flow: 'insurance',
});
export const apgContractorEmailFlow = createFlowExceutor({
  output: 'email',
  flow: 'apg',
  to: 'contractor',
});
export const apgBankEmailFlow = createFlowExceutor({
  output: 'email',
  to: 'bank',
  flow: 'apg',
});
export const workScheduleContractorEmailFlow = createFlowExceutor({
  output: 'email',
  flow: 'workSchedule',
  to: 'contractor',
});
export const workScheduleBankEmailFlow = createFlowExceutor({
  output: 'email',
  flow: 'workSchedule',
  to: 'bank',
});

// #endregion

// #region (SMS Flow Executor)
export const eotContractorSMSFlow = createFlowExceutor({
  output: 'sms',
  flow: 'eot',
  to: 'contractor',
});

export const pbgContractorSMSFlow = createFlowExceutor({
  output: 'sms',
  flow: 'pbg',
  to: 'contractor',
});

export const insuranceContractorSMSFlow = createFlowExceutor({
  output: 'sms',
  flow: 'insurance',
  to: 'contractor',
});

export const apgContractorSMSFlow = createFlowExceutor({
  output: 'sms',
  flow: 'apg',
  to: 'contractor',
});

export const workScheduleContractorSMSFlow = createFlowExceutor({
  output: 'sms',
  flow: 'workSchedule',
  to: 'contractor',
});

// #endregion
