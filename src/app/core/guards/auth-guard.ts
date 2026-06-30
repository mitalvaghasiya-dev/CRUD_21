import { inject } from "@angular/core";
import { CanActivateFn, Router } from "@angular/router";
import { Authservice } from "../service/authservice";

export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(Authservice);
  const router = inject(Router);

  if (authService.hasToken()) {
    return true;
  }

  router.navigate(["/login"]);
  return false;
};
