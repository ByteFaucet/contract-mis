import type { TApplicationActionDispatcher } from './types';

import type {
  CreateContractValidationSchema,
  EditContractValidationSchema,
  CreateAPGValidationSchema,
  EditAPGValidationSchema,
} from '~/shared/schema/contract';

import {
  newContractSchema,
  editContractSchema,
  newAPGSchema,
  editAPGSchema,
} from '~/shared/schema/contract';
import {
  checkForUniqueContract,
  createContract as createContractService,
  deleteContract as deleteContractService,
  toggleProjectCloseStatus as toggleProjectClosingService,
  updateContract as editContractService,
  createApg as createAPGService,
  updateApg as updateAPGService,
  deleteApg as deleteAPGService,
  toggleApgClosing as toggleApgClosingService
} from '../contracts';
import { json, redirect } from "@remix-run/node";
import { ZodError } from 'zod';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime';
import { redirectBack } from 'remix-utils';

// (contract) cRUD actions
const createContract: TApplicationActionDispatcher<
  CreateContractValidationSchema
> = async ({ form, notification }) => {
  try {
    let { _action, ...createData } = newContractSchema.parse(form);

    let alreadyExist = await checkForUniqueContract({
      where: {
        contractNo: createData.contractNo,
      },
    });

    if (alreadyExist) {
      notification.notify({
        type: 'error',
        title: 'Duplicate Contract No',
        message: 'Please use different contract no',
      });

      return json(
        {
          errors: {
            contractNo: 'ContractNo already in use.',
          },
        },
        {
          headers: {
            'Set-Cookie': await notification.commit(),
          },
        }
      );
    }

    // @ts-ignore: Because of date being undefined.
    // check and make it work
    let { id } = await createContractService(createData);

    notification.notify({
      type: 'success',
      title: 'Contract Created',
      message: 'Contract Successfuly Created',
    });

    return redirect(`/admin/contracts/${id}`, {
      headers: {
        'Set-Cookie': await notification.commit(),
      },
    });
  } catch (error) {
    if (error instanceof ZodError) {
      return {
        errors: Object.entries(error.flatten().fieldErrors).map(
          ([key, errors]) => ({ [key]: errors?.[0] })
        ),
      };
    }
  }
};

const deleteContract: TApplicationActionDispatcher<{
  id: string;
}> = async ({ payload, notification, user }) => {
  try {
    await deleteContractService({ id: payload.id, officeId: user.office.id });

    notification.notify({
      title: 'Successfully Deleted',
      type: 'success',
      message: 'Contract has been deleted',
    });
  } catch (error) {
    console.log('Deleting contract error: ', error);
    notification.notify({
      title: 'Error Deleting Contract',
      type: 'error',
      message: 'Contract could not be deleted',
    });
  } finally {
    return redirect('/admin/contracts', {
      headers: {
        'Set-Cookie': await notification.commit(),
      },
    });
  }
};

const editContract: TApplicationActionDispatcher<
  EditContractValidationSchema
> = async ({ notification, form, user, payload }) => {
  try {
    let { _action, id, officeId, ...updatedData } =
      editContractSchema.parse(form);

    let { id: updatedId } = await editContractService({
      id,
      officeId: user.office.id,
      updatedData,
    });

    notification.notify({
      title: 'Successfully Updated',
      type: 'success',
      message: 'Contract has been updated',
    });
    return redirect(`/admin/contracts/${updatedId}`, {
      headers: {
        'Set-Cookie': await notification.commit(),
      },
    });
  } catch (error) {
    console.log('Updating contract error: ', error);
    if (error instanceof PrismaClientKnownRequestError) {
      switch (error.code) {
        case 'P2002':
          notification.notify({
            type: 'error',
            title: 'Duplicate Contract No',
            message: 'Please use different contract no',
          });
          break;
        default:
          notification.notify({
            title: 'Error Updating Contract',
            type: 'error',
            message: 'Contract could not be updated',
          });
      }
    } else {
      notification.notify({
        title: 'Error Updating Contract',
        type: 'error',
        message: 'Contract could not be updated',
      });
    }

    return redirect(`/admin/contracts/${payload.id}`, {
      headers: {
        'Set-Cookie': await notification.commit(),
      },
    });
  }
};

// (apg) cRUD action
const createAPG: TApplicationActionDispatcher<
  CreateAPGValidationSchema
> = async ({ notification, payload, request, form, user }) => {
  try {
    let {
      _action,
      contractId,
      // (todo): remove this
      officeId: createOfficeId,
      ...createAPGData
    } = newAPGSchema.parse(form);

    await createAPGService({
      createAPGData: {
        ...createAPGData,
        contract: {
          connect: {
            id: contractId,
          },
        },

        office: {
          connect: {
            id: user.office.id,
          },
        },
      },
    });

    notification.notify({
      title: 'Successfully Created',
      type: 'success',
      message: 'Advanced Bank Guarantee has been created',
    });
  } catch (error) {
    console.log('Creating APG error: ', error);
    notification.notify({
      title: 'Error Creating APG',
      type: 'error',
      message: 'APG could not be created',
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

const deleteAPG: TApplicationActionDispatcher<{
  id: string;
  contractId: string;
}> = async ({ payload, notification, user, request }) => {
  try {
    await deleteAPGService({
      id: payload.id,
      contractId: payload.contractId,
      officeId: user.office.id,
    });

    notification.notify({
      title: 'Successfully deleted',
      type: 'success',
      message: 'Advanced Bank Guarantee has been deleted',
    });
  } catch (error) {
    console.log('Deleting APG error: ', error);
    notification.notify({
      title: 'Error Deleting APG',
      type: 'error',
      message: 'APG could not be deleted',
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

const editAPG: TApplicationActionDispatcher<EditAPGValidationSchema> = async ({
  payload,
  form,
  request,
  notification,
  user,
}) => {
  try {
    let {
      _action,
      id,
      // (todo): remove this
      officeId: editOfficeId,
      contractId,
      ...updateAPGData
    } = editAPGSchema.parse(form);

    await updateAPGService({
      contractId,
      id,
      officeId: user.office.id,
      updateAPGData,
    });

    notification.notify({
      title: 'Successfully updated',
      type: 'success',
      message: 'Advanced Bank Guarantee has been updated',
    });
  } catch (error) {
    console.log('Updating APG error: ', error);
    notification.notify({
      title: 'Error Updating APG',
      type: 'error',
      message: 'APG could not be updated',
    });
  } finally {
    return redirectBack(request, {
      fallback: `/admin/contracts/${payload.contractId}/edit`,
      headers: {
        'Set-Cookie': await notification.commit(),
      },
    });
  }
};

// (qol)
const toggleProjectClosing: TApplicationActionDispatcher<{
  id: string;
  officeId: string;
  isClosed: 'true' | 'false';
}> = async ({ payload, notification, user }) => {
  try {
    let currentStatus = payload.isClosed === 'true';

    await toggleProjectClosingService({
      id: payload.id,
      officeId: user.office.id,
      currentStatus,
    });

    notification.notify({
      title: `Contract is ${currentStatus ? 'opened' : 'closed'}`,
      type: 'success',
      message: 'Contract Status has been changed!',
    });
  } catch (error) {
    console.log('Error handling project status: ', error);
    notification.notify({
      title: "Contract Status couldn't be changed",
      type: 'error',
      message: "Contract Status couldn't be changed",
    });
  } finally {
    return json(
      { ok: true },
      {
        headers: {
          'Set-Cookie': await notification.commit(),
        },
      }
    );
  }
};
const toggleApgClosing: TApplicationActionDispatcher<{
  id: string;
  contractId: string;
  officeId: string;
  isClosed: 'true' | 'false';
}> = async ({ payload, notification, user }) => {
  try {
    let currentStatus = payload.isClosed === 'true';

    await toggleApgClosingService({
      id: payload.id,
      contractId: payload.contractId,
      officeId: user.office.id,
      currentStatus,
    });

    notification.notify({
      title: `APG is ${currentStatus ? 'opened' : 'closed'}`,
      type: 'success',
      message: 'APG Status has been changed!',
    });
  } catch (error) {
    console.log('Error handling project status: ', error);
    notification.notify({
      title: "APG Status couldn't be changed",
      type: 'error',
      message: "APG Status couldn't be changed",
    });
  } finally {
    return json(
      { ok: true },
      {
        headers: {
          'Set-Cookie': await notification.commit(),
        },
      }
    );
  }
};

const ACTION_DISPATCHERS: PartialRecord<
  TActions,
  TApplicationActionDispatcher<any>
> = {
  createContract,
  deleteContract,
  editContract,
  toggleProjectClosing,
  createAPG,
  deleteAPG,
  editAPG,
  toggleApgClosing,
};

export default ACTION_DISPATCHERS;
