// All the types for the application must exist here
// Such that we have single source of truth and we can access it anywhere in the application

// #region (Auth)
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
// #endregion
