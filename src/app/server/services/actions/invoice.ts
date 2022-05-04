import { db } from '~/server/db/index.server';
import { TApplicationActionDispatcher } from './types';
import {
  officeUpdateSchema,
  OfficeUpdateSchemaProps,
} from '~/shared/schema/settings';
import { json } from "@remix-run/node";
import { handleRetryFailedEvent } from '../invoice';

const retryFailedEvent: TApplicationActionDispatcher<{
  id: string;
}> = async ({ request, user, payload }) => {
  return await handleRetryFailedEvent(request, {
    id: payload.id,
    officeId: user.office.id,
  });
};

// (action dispatchers)
const ACTION_DISPATCHERS: PartialRecord<
  TActions,
  TApplicationActionDispatcher<any>
> = {
  retryFailedEvent,
};

export default ACTION_DISPATCHERS;
