import { db } from '~/server/db/index.server';
import { TApplicationActionDispatcher } from './types';
import {
  officeUpdateSchema,
  OfficeUpdateSchemaProps,
} from '~/shared/schema/settings';
import { json } from "@remix-run/node";

const updateOfficeInformation: TApplicationActionDispatcher<
  OfficeUpdateSchemaProps
> = async ({ form, notification, user }) => {
  try {
    let { _action, id, ...updateData } = officeUpdateSchema.parse(form);

    await db.office.update({
      where: {
        id: user.office.id,
      },
      data: { ...updateData },
    });
    notification.notify({
      type: 'success',
      title: 'Office Information Updated',
    });
  } catch (error) {
    console.log('Office Information Update Failed: ', error);
    notification.notify({
      type: 'error',
      title: 'Office Information Update Failed',
    });
  } finally {
    return json(
      {},
      {
        headers: {
          'Set-Cookie': await notification.commit(),
        },
      }
    );
  }
};

// (action dispatchers)
// @ts-ignore
const ACTION_DISPATCHERS: Record<
  TActions,
  TApplicationActionDispatcher<any>
> = {
  updateOfficeInformation,
};

export default ACTION_DISPATCHERS;
