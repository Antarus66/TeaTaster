import type { paths } from '@/shared/types/schema';

type Signup = paths['/api/v2/account/auth/signup/']['post'];
type Login = paths['/api/v2/account/auth/sign-in/']['post'];
type Verify = paths['/api/v2/account/auth/verify-email/']['post'];
type Reset = paths['/api/v2/account/auth/password-reset/']['post'];
type Change = paths['/api/v2/account/auth/password-reset/confirm/']['post'];
type Proof = paths['/api/v2/account/auth/reauthenticate/']['post'];

export type SignupBody = Signup['requestBody']['content']['application/json'];
export type LoginBody = Login['requestBody']['content']['application/json'];
export type VerifyBody = Verify['requestBody']['content']['application/json'];
export type ResetBody = Reset['requestBody']['content']['application/json'];
export type ChangeBody = Change['requestBody']['content']['application/json'];
export type ProofBody = Proof['requestBody']['content']['application/json'];
export type PasswordOutcome = Login['responses'][200]['content']['application/json'];
