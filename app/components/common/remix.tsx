// remix
import {
  LinkProps,
  FormProps,
  useSearchParams,
  Link as RemixLink,
  Form as RemixForm,
} from 'remix';

type PreserveParamsProps = {
  preserveParams?: boolean;
};

function Link(props: LinkProps & PreserveParamsProps) {
  const [searchParams] = useSearchParams();
  let { to, preserveParams, ...rest } = props;

  if (!preserveParams) {
    return <RemixLink {...rest} to={to} />;
  }

  const querySymbol = to.toString().includes('?') ? '&' : '?';

  to = `${to}${querySymbol}${searchParams.toString()}`;

  return <RemixLink {...rest} to={to} />;
}

function Form(props: FormProps & PreserveParamsProps) {
  const [searchParams] = useSearchParams();
  let { action, preserveParams, ...rest } = props;

  if (!preserveParams) {
    return <RemixForm {...rest} action={action} />;
  }

  const querySymbol = action?.toString().includes('?') ? '&' : '?';

  action = `${action}${querySymbol}${searchParams.toString()}`;

  return <RemixForm {...props} action={action} />;
}

export { Link, Form };
