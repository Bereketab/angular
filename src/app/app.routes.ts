import { Routes } from '@angular/router';
import { DashBoardComponentComponent } from '../component/dash-board-component/dash-board-component.component';
import { ProfileComponentComponent } from '../component/profile-component/profile-component.component';
import { SettingsComponentComponent } from '../component/settings-component/settings-component.component';
import { LoginComponentComponent } from '../component/login-component/login-component.component';
import { authGuard } from '../core /guards/auth.guard';
import { RegisterComponent } from '../component/register/register.component';
import { UserListComponent } from '../component/user-list/user-list.component';
import { UserSearchComponent } from '../component/user-search/user-search.component';
import { UserDetailsComponent } from '../component/user-detail/user-detail.component';



export const routes: Routes = [
  { path: '', redirectTo: '/dashboard', pathMatch: 'full' },
  { 
    path: 'dashboard', 
    component: DashBoardComponentComponent,
    canActivate: [authGuard]  // ← Protected route
  },
  { 
    path: 'profile', 
    component:   ProfileComponentComponent ,
    canActivate: [authGuard]  // ← Protected route
  },
  { 
    path: 'settings', 
    component: SettingsComponentComponent,
    canActivate: [authGuard]  // ← Protected route
  },
  { path: 'login', component: LoginComponentComponent },
    { path: 'register', component: RegisterComponent },
      { 
    path: 'users', 
    component: UserListComponent,
    canActivate: [authGuard]
  },

  { path: 'users/search', component: UserSearchComponent, canActivate: [authGuard] },
  { path: 'users/:id', component: UserDetailsComponent, canActivate: [authGuard] },
];