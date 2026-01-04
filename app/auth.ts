import {
  getCurrentUser,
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
