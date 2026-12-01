import "server-only";

import { cookies } from "next/headers";

import type { AuthenticatedUser } from "@/types/api";

/** The signed-in user, fresh from the API. Rejects signed-out users. */
export const getCurrentUser = async () => {
  const token = (await cookies()).get("auth_token")?.value;
  const apiBaseUrl = process.env.NEXT_PUBLIC_APP_SERVER_DOMAIN?.replace(
    /\/$/,
    "",
  );

  if (!token)
    throw new Error("Your session has expired. Please sign in again.");
  if (!apiBaseUrl) throw new Error("The account service is not configured.");

  const response = await fetch(`${apiBaseUrl}/api/me`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });

  if (response.status === 401 || response.status === 403) {
    throw new Error("Your session has expired. Please sign in again.");
  }
  if (!response.ok) throw new Error("Your account could not be verified.");

  return (await response.json()) as AuthenticatedUser;
};

/** Rejects signed-out users and advertisers, who cannot manage shared files. */
export const getAuthorizedStaff = async (
  forbiddenMessage = "You do not have access to this page.",
) => {
  const user = await getCurrentUser();
  if (user.user_type === "Advertiser") throw new Error(forbiddenMessage);
  return user;
};
