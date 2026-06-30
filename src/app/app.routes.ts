import { Routes } from "@angular/router";
import { authGuard } from "./core/guards/auth-guard";

export const routes: Routes = [
  {
    path: "",
    redirectTo: "login",
    pathMatch: "full",
  },

  {
    path: "login",
    loadComponent: () =>
      import("./module/login/login").then((m) => m.Login)
  },

  {
    path: "register",
    loadComponent: () =>
      import("./module/registration/registration").then((m) => m.Registration)
  },

  {
    path: "dashboard",
    canActivate: [authGuard],
    loadComponent: () =>
      import("./module/dashboard/dashboard").then((m) => m.Dashboard)
  },

  {
    path: "**",
    redirectTo: "login",
  },
];
