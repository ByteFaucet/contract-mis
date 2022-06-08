// All the types for the application must exist here
// Such that we have single source of truth and we can access it anywhere in the application

// #region (imports)
type TContract = import('@prisma/client').Contract;
type TAdvancedPaymentGuarantee =
  import('@prisma/client').AdvancedPaymentGuarantee;
type TAssociatedPayments = import('@prisma/client').AssociatedPayments;
type TUserRole = import('@prisma/client').UserRole;
type TOffice = import('@prisma/client').Office;
type TSettings = import('@prisma/client').Settings;
type TProjectLife = import('@prisma/client').ProjectLife;
type TRelatedDocument = import('@prisma/client').RelatedDocument
// #endregion

// #region (Auth)
type TAuthenticationUser = {
  id: string;
  createdAt: Date;
  updatedAt: Date;
  lastLoginDate: Date;
  isBlocked: boolean;
  isActive: boolean;
  isFirstPasswordSet: boolean;
  email: string;
  name: string | null;
  phoneNumber: string | null;
  role: TUserRole;
  officeId: string;
  office: TOffice & { settings: TSettings };
};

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
  relatedDocuments: TRelatedDocument[],
  advancedPaymentGuarantees: (TAdvancedPaymentGuarantee & {
    associatedPayments: TAssociatedPayments[];
    RelatedDocument: TRelatedDocument[];
  })[];
};
// #endregion

type TFlow =
  | 'apg'
  | 'pbg'
  | 'eot'
  | 'insurance'
  | 'workSchedule'
  | 'laborInsurance';
type TOutput = 'email' | 'sms';
type TFlowStatus = 'on time' | 'about to expire' | 'expired';
type TContractStatus = 'project closed' | 'project opened';
type TTemplateType = 'bank' | 'contractor' | 'insurance';
type TOrder = 'asc' | 'desc';

type TActions =
  | 'deleteContract'
  | 'toggleProjectClosing'
  | 'updateOfficeInformation'
  | 'editAPG'
  | 'createAPG'
  | 'deleteAPG'
  | 'createContract'
  | 'editContract'
  | 'resetPassword'
  | 'initiateResetPassword'
  | 'retryFailedEvent'
  | 'createPayment'
  | 'updatePayment'
  | 'deletePayment'
  | 'createDocument'
  | 'deleteDocument'
  | 'toggleApgClosing'
  | '__testAction__';

type TSearchParamsProps = {
  total?: string;
  page?: string;
  search?: string;
  flow?: Exclude<TFlow, 'eot'>;
  global?: TContractStatus;
  status?: TFlowStatus;
  projectLife?: TProjectLife;
};

type PartialRecord<K extends keyof any, T> = {
  [P in K]?: T;
};
