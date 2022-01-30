// All the types for the application must exist here
// Such that we have single source of truth and we can access it anywhere in the application

// #region (imports)
type TContract = import('@prisma/client').Contract;
type TAdvancedPaymentGuarantee =
  import('@prisma/client').AdvancedPaymentGuarantee;
// #endregion

// #region (Auth)
type LoginProps = {
  email: string;
  password: string;
};

type RegisterProps = {
  name: string;
  email: string;
  password: string;
  officeName: string;
  phoneNumber?: string;
  province?: string;
  municipality: string;
  ward: string;
  district: string;
};

type ResetPasswordProps = {
  email: string;
  token: string;
};

type InitiateResetPasswordProps = {
  email: string;
};
// #endregion

// #region (Contract)
type TContractDetails = TContract & {
  advancedPaymentGuarantees: TAdvancedPaymentGuarantee[];
};
// #endregion
