import { ActionFunction, LoaderFunction } from 'remix';
import { requireUser } from '~/shared/utils/requireUser.server';

export let action: ActionFunction = async ({ request }) => {};

export let loader: LoaderFunction = async ({ request }) => {
  return requireUser(request, async ({ user }) => {});
};
