// remix
import { AppLoadContext, SessionStorage } from '@remix-run/server-runtime';

// third-party
import { AuthenticateOptions, Strategy } from 'remix-auth';

export interface FormStrategyVerifyParams {
  form: FormData;
  context?: AppLoadContext;
}

export class FormStrategy<User> extends Strategy<
  User,
  FormStrategyVerifyParams
> {
  name = 'form';

  async authenticate(
    request: Request,
    sessionStorage: SessionStorage,
    options: AuthenticateOptions
  ): Promise<User> {
    let form = await request.formData();

    let user: User;
    try {
      user = await this.verify({ form, context: options.context });
    } catch (error) {
      let message = (error as Error).message;
      return await this.failure(message, request, sessionStorage, options);
    }

    return this.success(user, request, sessionStorage, options);
  }
}
