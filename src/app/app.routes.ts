import { Routes } from '@angular/router';
import { SsoLoginComponent } from './sso-login/sso-login.component';
import { MainDashboardComponent } from './main-dashboard/main-dashboard.component';
import { AssetMappingComponent } from './asset-mapping/asset-mapping.component';
import { ScanreportComponent } from './scanreport/scanreport.component';
import { SynchronizationComponent } from './synchronization/synchronization.component';
import { UserManagementComponent } from './user-management/user-management.component';
import { HomeComponent } from './home/home.component';
import { MedicalComponent } from './medical/medical.component';
import { DentalComponent } from './dental/dental.component';
import { EngineeringComponent } from './engineering/engineering.component';
import { ArtsComponent } from './arts/arts.component';
import { DemoComponent } from './demo/demo.component';

import { AuthGuard } from './auth.guard';

export const routes: Routes = [
    {path:'',component:SsoLoginComponent,data: { breadcrumbs: 'Login' }},
    {path:'login',component:SsoLoginComponent,data: { breadcrumbs: 'Login' }},
    {path: 'home',component:HomeComponent,data: {breadcrumbs: 'Home'}},
    {path: 'medical',component:MedicalComponent,data:{breadcrumbs: 'Medical'}},
    {path: 'dental',component:DentalComponent,data:{breadcrumbs: 'Dental'}},
    {path: 'engineering',component:EngineeringComponent,data:{breadcrumbs: 'Engineering'}},
    {path: 'arts',component:ArtsComponent,data:{breadcrumbs: 'Arts'}},
    {path:'main-dashboard',component:MainDashboardComponent,data: { breadcrumbs: 'Main-dashboard' }},
    {path:'asset-mapping',component:AssetMappingComponent,data: { breadcrumbs: 'Asset-mapping' }},
    {path:'scan-report',component : ScanreportComponent,data:{breadcrumbs:'Scan-report'}},
    {path:'synchronization',component:SynchronizationComponent,data:{breadcrumbs:'Synchronization'}},
    {path:'user-management',component:UserManagementComponent,data:{breadcrumbs:'User-Management'}},
    {path:'demo',component:DemoComponent,data:{breadcrumbs:'Demo'}},
];
