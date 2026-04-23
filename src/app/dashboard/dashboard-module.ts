import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { DashboardRoutingModule } from './dashboard-routing-module';
import { Dashboard } from './dashboard/dashboard';
import { Users } from './users/users';
import { UserForm } from './user-form/user-form';

@NgModule({
  declarations: [Dashboard, Users, UserForm],
  imports: [CommonModule, DashboardRoutingModule],
})
export class DashboardModule {}
