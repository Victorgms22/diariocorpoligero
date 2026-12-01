import { getRouteApi } from "@tanstack/react-router";
const authRoute = getRouteApi("/_authenticated");
export function useUserId(): string {
  return authRoute.useRouteContext().userId;
}
