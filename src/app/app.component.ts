import { Component, OnInit, viewChild } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { MainDashboardComponent } from './main-dashboard/main-dashboard.component';
import { DialogModule } from 'primeng/dialog';


import { MedicalComponent } from './medical/medical.component';
import { RegistrationService } from './services/registration.service';
import { HttpClient } from '@angular/common/http';
import { ReactiveFormsModule } from '@angular/forms';


@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet,MainDashboardComponent, DialogModule,ReactiveFormsModule, MedicalComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent implements OnInit{
  title = 'Hoplites';
  excelService: any;
  
 
 
  constructor(private _registrationService: RegistrationService,private _http: HttpClient){
     
  }
  ngOnInit(): void{
    this.getRegistrationList();
  }
 getRegistrationList(){
  this._registrationService.getRegistrationList().subscribe({
    next:(res) =>{
      console.log(res);
    },
    error : console.log,
  })
 }
 
}
