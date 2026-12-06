import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { HomeComponent } from './home.component';
import { LoginComponent } from './login.component';
import { RegisterComponent } from './register.component';
import { DashboardComponent } from './dashboard.component';
import { IncidentComponent } from './incident.component';
import { EditIncidentComponent } from './edit-incident.component';



const routes: Routes = [
  {
    path: '',pathMatch: 'full',component: HomeComponent
  },
  {
    path: 'login',component: LoginComponent
  },
  {
    path: 'register',component: RegisterComponent
  },
  {
    path: '**',redirectTo: ''
  },
  {
    path: 'dashboard', component: DashboardComponent
  },
    {
    path: 'incident', component: IncidentComponent
  },
  {
    path: 'incident/edit/:id', component: EditIncidentComponent
  },


];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule {}