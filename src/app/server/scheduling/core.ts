import { Office, Settings } from '@prisma/client';
import { createRenderable } from '~/server/scheduling/generators/pdf';

export function createFlowExceutor<
  T extends TTemplateType,
  F extends TFlow,
  O extends TOutput
>({ output, flow, to }: { output: O; flow: F; to: T }) {
  return async (
    props: Record<string, any>,
    office?: Office & { settings: Settings }
  ) => {
    let renderer = await createRenderable({ output, flow, type: to });
    // (todo): add the sending email and sms within this,
    // so we don't have to repeat the same thing over and over again
    return renderer(props, office);
  };
}
