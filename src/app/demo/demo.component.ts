import { ChangeDetectorRef,ChangeDetectionStrategy, Component, OnInit, signal, ViewEncapsulation } from '@angular/core';
import { HeaderComponent } from '../layout/header/header.component';
import { SideBarComponent } from '../layout/side-bar/side-bar.component';
import { FooterComponent } from '../layout/footer/footer.component';
import { CommonModule } from '@angular/common';
import { DialogModule } from 'primeng/dialog';
import { TableModule } from 'primeng/table';
import { ChartModule } from "primeng/chart";
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { PrimeNGConfig } from 'primeng/api';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { FormsModule } from '@angular/forms';
import { RegistrationService } from '../services/registration.service';
import { PaginatorModule, PaginatorState } from 'primeng/paginator';
import { ButtonModule } from 'primeng/button';
import { ConfirmationService, MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import * as XLSX from 'xlsx';
import { CalendarModule } from 'primeng/calendar';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { __values } from 'tslib';
import {  ViewChild, TemplateRef } from '@angular/core';
import { MatDialog,MatDialogRef } from '@angular/material/dialog';
import { MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-demo',
  standalone: true,
  imports: [
    HeaderComponent,
    SideBarComponent,
    CommonModule,
    FooterComponent,
    DialogModule,
    TableModule,
    ChartModule,
    FormsModule,
    ReactiveFormsModule,
    PaginatorModule,
    ButtonModule,
    ToastModule,
    CalendarModule,
    ConfirmDialogModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatButtonModule,

  ],
  providers: [ConfirmationService, MessageService],
  templateUrl: './demo.component.html',
  styleUrl: './demo.component.css'
})
export class DemoComponent implements OnInit {
  dialogRef!: MatDialogRef<any>;
  @ViewChild('addUserDialog') addUserDialog!: TemplateRef<any>;
  registrationForm!: FormGroup;
  isPopupOpen = false;
  feedbacks: any[] = [];

  formData = {
    name: '',
    email: '',
    message: ''
  };
    
    visible: boolean = false;
    
    products: any[] = [];
    uniqueProducts: any[] = [];
    
    sidebarExpanded = false;
    isSidebarOpen = false;
    headDropDetail: any;
    OverAllStsVulnerabilitiesDetail: any;
    connectedSGID: any;
    selectedRegion: string = '';
    selectedBusiness: string = '';
    dropdownDisabled: boolean = false;
    reportgroup!: FormGroup;
    today: string | undefined;
    //data: { labels: string[]; datasets: { label: string; data: number[]; fill: boolean; borderColor: string; tension: number; }[]; } | undefined;
    allItems: any;
    MessageService: any;
    exceldata: any;
    excelService: any;
    myForm: any;
    searchQuery: any;
    
    inputValue: string = '';
    displayPopup: boolean = false;
    data: any;
  userService: any;
  fb: any;
    constructor(
      private router: Router,private dialog: MatDialog,
      private http: HttpClient, private primengConfig: PrimeNGConfig, private cdr: ChangeDetectorRef,
      private _fb: FormBuilder, private _registrationService: RegistrationService, private confirmationService: ConfirmationService, private messageService: MessageService) {
      
  
    }
  ngOnInit(): void {
    this.registrationForm = this.fb.group({
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      sgid: ['', Validators.required],
      mailid: ['', [Validators.required, Validators.email]],
      validFrom: ['', Validators.required],
      validTo: ['', Validators.required],
      userProfile: ['', Validators.required]
    });
  }
  
  
    onToggleSidebar() {
      this.sidebarExpanded = this.sidebarExpanded;
    }
    
   onclick(){
    this.isPopupOpen = true;
    const dialogRef = this.dialog.open(this.addUserDialog, {
      width: '600px',
      position: { top: '10%', bottom: '', left: '27%', right: '' },
      
    });

    dialogRef.afterClosed().subscribe(() => {
      this.isPopupOpen = false;
    });
   }
   
   onFormSubmit(): void {
    if (this.registrationForm.valid) {
      console.log(this.registrationForm.value);
      this.dialog.closeAll(); // Close the dialog after submit
    }
  }

  submitted() {
    // Optional: Additional submit logic
  }
  
  get firstName() {
    return this.registrationForm.get('firstName') as FormControl;
  }
  get lastName() {
    return this.registrationForm.get('lastName') as FormControl;
  }
  get sgid() {
    return this.registrationForm.get('sgid') as FormControl;
  }
  get mailid() {
    return this.registrationForm.get('mailid') as FormControl;
  }
  get validFrom() {
    return this.registrationForm.get('validFrom') as FormControl;
  }
  get validTo() {
    return this.registrationForm.get('validTo') as FormControl;
  }
  get userProfile() {
    return this.registrationForm.get('userProfile') as FormControl;
  } 
   

}
