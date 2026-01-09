import {
  confirmResetPassword,
  getCurrentUser,
  resetPassword,
  signIn,
  signOut,
} from "@aws-amplify/auth";

/**
 * Login with Cognito (email + password)
 */
export async function login(email: string, password: string) {
  return await signIn({
    username: email,
    password,
  });
}

/**
 * Logout current user
 */
export async function logout() {
  await signOut();
}

/**
 * Check if user is logged in
 */
export async function isLoggedIn(): Promise<boolean> {
  try {
    await getCurrentUser();
    return true;
  } catch {
    return false;
  }
}

/**
 * Step 1: Request password reset code
 * (Always returns success even if user does not exist)
 */
export async function requestPasswordReset(email: string) {
  return await resetPassword({
    username: email,
  });
}

/**
 * Step 2: Confirm password reset with code + new password
 */
export async function confirmPasswordReset(
  email: string,
  code: string,
  newPassword: string
) {
  return await confirmResetPassword({
    username: email,
    confirmationCode: code,
    newPassword,
  });
}
