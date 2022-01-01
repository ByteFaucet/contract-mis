// types
type LoginProps = {
  email: string;
  password: string;
};

type RegisterProps = {
  email: string;
  password: string;
};

type ResetPasswordProps = {
  email: string;
  token: string;
};

// basic auth system
export async function login({ email, password }: LoginProps) {
  return;
}

export async function register({}: RegisterProps) {
  return;
}

export async function resetPassword({}: ResetPasswordProps) {
  return;
}
