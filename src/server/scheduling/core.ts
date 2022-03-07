import { Office, Settings } from '@prisma/client';
import {
  createRenderable,
  generatedHtmlToPdf,
} from '~/server/services/core/generator/pdf';
import { RendererContenxt } from '~/server/services/core/generator/types';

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
    return renderer(props, office);
  };
}

// #region (Email Flow Excecutors)
const eotContractorEmailFlow = createFlowExceutor({
  output: 'email',
  flow: 'eot',
  to: 'contractor',
});
const pbgContractorEmailFlow = createFlowExceutor({
  output: 'email',
  flow: 'pbg',
  to: 'contractor',
});
const pbgBankEmailFlow = createFlowExceutor({
  output: 'email',
  to: 'bank',
  flow: 'pbg',
});
const insuranceContractorEmailFlow = createFlowExceutor({
  output: 'email',
  flow: 'insurance',
  to: 'contractor',
});
const insuranceToInsuranceEmailFlow = createFlowExceutor({
  output: 'email',
  to: 'insurance',
  flow: 'insurance',
});
const apgContractorEmailFlow = createFlowExceutor({
  output: 'email',
  flow: 'apg',
  to: 'contractor',
});
const apgBankEmailFlow = createFlowExceutor({
  output: 'email',
  to: 'bank',
  flow: 'apg',
});
const workScheduleContractorEmailFlow = createFlowExceutor({
  output: 'email',
  flow: 'workSchedule',
  to: 'contractor',
});
const workScheduleBankEmailFlow = createFlowExceutor({
  output: 'email',
  flow: 'workSchedule',
  to: 'bank',
});

// #endregion

// #region (SMS Flow Executor)
const eotContractorSMSFlow = createFlowExceutor({
  output: 'sms',
  flow: 'eot',
  to: 'contractor',
});

const pbgContractorSMSFlow = createFlowExceutor({
  output: 'sms',
  flow: 'pbg',
  to: 'contractor',
});

const insuranceContractorSMSFlow = createFlowExceutor({
  output: 'sms',
  flow: 'insurance',
  to: 'contractor',
});

const apgContractorSMSFlow = createFlowExceutor({
  output: 'sms',
  flow: 'apg',
  to: 'contractor',
});

const workScheduleContractorSMSFlow = createFlowExceutor({
  output: 'sms',
  flow: 'workSchedule',
  to: 'contractor',
});

// #endregion

export { workScheduleBankEmailFlow, workScheduleContractorEmailFlow };
