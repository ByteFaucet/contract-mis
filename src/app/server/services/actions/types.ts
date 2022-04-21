import { Params } from 'react-router';
import { getNotifySession } from '~/client/shared/utils/notification.server';

export type THandleActionContext<T> = {
  request: Request;
  params: Params<string>;
  context: any;
  user: TAuthenticationUser;
  method: string;
  payload: T;
  form: FormData;
  notification: Awaited<ReturnType<typeof getNotifySession>>;
  action: TActions;
};

export type TApplicationActionDispatcher<T> = (
  args: THandleActionContext<T>
) => Promise<Response> | Response | Promise<any> | any;
