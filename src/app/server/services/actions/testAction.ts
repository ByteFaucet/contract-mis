import type { TApplicationActionDispatcher } from './types';

const __testAction__: TApplicationActionDispatcher<Record<string, any>> = ({
  payload,
}) => {
  return {};
};

const ACTION_DISPATCHERS: PartialRecord<
  TActions,
  TApplicationActionDispatcher<any>
> = {
  __testAction__,
};

export default ACTION_DISPATCHERS;
