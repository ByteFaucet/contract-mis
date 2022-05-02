import { ActionFunction, LoaderFunction, redirect } from "@remix-run/node";
import { UPLOADER_FLOW_CONFIG } from '~/client/helpers/constants';
import { requireUser } from '~/shared/utils/requireUser.server';
import { parseMultiPartFormWithFile } from '~/shared/utils/uploader.server';

export let action: ActionFunction = async ({ request }) => {
  return requireUser(request, async ({ user }) => {
    let form = await parseMultiPartFormWithFile(request, {
      name: user.office.name,
      id: user.office.id,
    });
    UPLOADER_FLOW_CONFIG.field;
    if (form.get(UPLOADER_FLOW_CONFIG.field) !== UPLOADER_FLOW_CONFIG.value)
      return redirect('/dashboard');

    return {
      url: form.get('image'),
    };
  });
};

export let loader: LoaderFunction = async ({ request }) => {
  return redirect('/admin/dashboard');
};
