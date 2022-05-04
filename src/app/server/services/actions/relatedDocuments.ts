import { redirectBack } from 'remix-utils';
import {
  CreateDocumentSchema,
  newDocumentSchema
} from '~/client/shared/schema/relatedDocuments';
import { RelatedDocumentService } from '../contracts';

import type { TApplicationActionDispatcher } from './types';

const createDocument: TApplicationActionDispatcher<
  CreateDocumentSchema
> = async ({ user, payload, notification, request, form }) => {
  try {
    let { type, name, url, contractId, apgId } = newDocumentSchema.parse(form);

    await RelatedDocumentService.create({
      type, name, url, contractId, apgId,
      officeId: user.officeId
    })

    notification.notify({
      title: 'Successfully Created',
      type: 'success',
      message: 'Document successfully added',
    });
  } catch (error) {
    console.log('Creating Document error: ', error);
    notification.notify({
      title: 'Error Creating Document',
      type: 'error',
      message: 'Document couldn\'t be  added',
    });
  } finally {
    return redirectBack(request, {
      fallback: `/admin/contracts/${payload.contractId}`,
      headers: {
        'Set-Cookie': await notification.commit(),
      },
    });
  }
};


const deleteDocument: TApplicationActionDispatcher<{
  id: string;
  contractId: string;
}> = async ({ user, payload, notification, request }) => {
  try {
    await RelatedDocumentService.delete({
      id: payload.id,
      officeId: user.office.id
    })
    notification.notify({
      title: 'Successfully Deleted',
      type: 'success',
      message: 'Document successfully deleted',
    });
  } catch (error) {
    console.log('Deleting Document error: ', error);
    notification.notify({
      title: 'Error Creating Document',
      type: 'error',
      message: 'Document couldn\'t be  deleted',
    });
  } finally {
    return redirectBack(request, {
      fallback: `/admin/contracts/${payload.contractId}`,
      headers: {
        'Set-Cookie': await notification.commit(),
      },
    });
  }
};

// (action dispatchers)
const ACTION_DISPATCHERS: PartialRecord<
  TActions,
  TApplicationActionDispatcher<any>
> = {
  createDocument,
  deleteDocument,
};

export default ACTION_DISPATCHERS;
