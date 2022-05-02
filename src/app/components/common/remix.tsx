// remix
import {
  Form as RemixForm,
  FormProps as RemixFormProps,
  Link as RemixLink,
  LinkProps as RemixLinkProps,
  useSearchParams,
} from "@remix-run/react";

type PreserveParamsProps = {
  preserveParams?: boolean;
};

function Link(props: RemixLinkProps & PreserveParamsProps) {
  const [searchParams] = useSearchParams();
  let { to, preserveParams, ...rest } = props;

  if (!preserveParams) {
    return <RemixLink {...rest} to={to} />;
  }

  const querySymbol = to.toString().includes('?') ? '&' : '?';

  to = `${to}${querySymbol}${searchParams.toString()}`;

  return <RemixLink {...rest} to={to} />;
}

function Form(props: RemixFormProps & PreserveParamsProps) {
  const [searchParams] = useSearchParams();
  let { action, preserveParams, ...rest } = props;

  if (!preserveParams) {
    return <RemixForm {...rest} action={action} />;
  }

  const querySymbol = action?.toString().includes('?') ? '&' : '?';

  action = `${action ?? ''}${querySymbol}${searchParams.toString()}`;

  return <RemixForm {...rest} action={action} />;
}

export { Link, Form };
