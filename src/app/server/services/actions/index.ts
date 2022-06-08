import { ActionFunction, json } from '@remix-run/node';
import invariant from 'tiny-invariant';
import { getNotifySession } from '~/client/shared/utils/notification.server';
import { requireUser } from '~/shared/utils/requireUser.server';
import type {
  THandleActionContext,
  TApplicationActionDispatcher,
} from './types';

// (action dispatchers)
import paymentDispatchers from './payments';
import contractDispatchers from './contracts';
import invoiceActionDispatchers from './invoice';
import settingsActionDispatchers from './settings';
import relatedDocumentDispatchers from "./relatedDocuments"

const ACTION_TYPES: TActions[] = [
  'deleteContract',
  'toggleProjectClosing',
  'updateOfficeInformation',
  'editAPG',
  'createAPG',
  'deleteAPG',
  'createContract',
  'editContract',
  'resetPassword',
  'initiateResetPassword',
  'retryFailedEvent',
  'createPayment',
  'updatePayment',
  'deletePayment',
  'createDocument',
  'deleteDocument',
  'toggleApgClosing',
  '__testAction__',
];

// (note): This are only the allow action dispatchers
const ACTION_TO_DISPATCHERS: PartialRecord<
  TActions,
  TApplicationActionDispatcher<any>
> = {
  ...contractDispatchers,
  ...invoiceActionDispatchers,
  ...paymentDispatchers,
  ...settingsActionDispatchers,
  ...relatedDocumentDispatchers,
};

// handleApplicationAction, deals with all the actions, validates and call appropriacte action functions
// it passes on the request, context, and params from remix to the action function that can be handled accordingly.
// can register actions
// so now we can group all the actions into a folder for the whole app, such that we can later use them accordingly
const handleApplicationAction: ActionFunction = async ({
  request,
  params,
  context,
}) => {
  console.log({ params });
  // (todo): Later on handle un-authenticated actions too
  // for now, we just migrated all the authenticated actions
  return requireUser(request, async ({ user }) => {
    const formData = await request.formData();
    const action = formData.get('_action') as unknown as TActions;

    // validate actions and throw an invariant
    invariant(
      ACTION_TYPES.includes(action),
      `Invalid Action: ${action}. Please try with proper action.`
    );

    const dispatcher = ACTION_TO_DISPATCHERS?.[action];

    // validate actions and throw an invariant
    invariant(
      dispatcher,
      `Invalid Action: ${action}. No Dispatcher associated with it`
    );

    console.log(`[Handling ${action} for user ${user.id}-${user.email}]`);

    const notification = await getNotifySession(request);

    const actionContext: THandleActionContext<Record<string, any>> = {
      request,
      params,
      context,
      user,
      method: request.method,
      form: formData,
      payload: Object.fromEntries(formData),
      notification,
      action,
    };

    try {
      // (todo): Handle Middleware level conditions here.
      return await dispatcher(actionContext);
    } catch (error) {
      // (todo): Send these error to an error tracking system.
      // for now we can log it
      console.log(`Unknown Error Occurred`, error);

      notification.notify({
        title: 'Unexpected Server Error',
        type: 'error',
        message:
          'We are unable to process your request currently. Please contact the maintainece team.',
      });

      // Something, unknown error has occurred within the actionHandlers.
      return json(
        { serverError: 'Something went wrong' },
        {
          headers: {
            'Set-Cookie': await notification.commit(),
          },
        }
      );
    }
  });
};

export { handleApplicationAction };
