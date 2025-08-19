import { ChangeDetectorRef,ChangeDetectionStrategy, Component, OnInit, signal, ViewEncapsulation, HostListener, Inject } from '@angular/core';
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
import { MenuItem } from 'primeng/api';
import { MenuModule } from 'primeng/menu';
import { DropdownModule } from 'primeng/dropdown';
import { MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatDialog } from '@angular/material/dialog';
import { TemplateRef, ViewChild,AfterViewInit } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatMenuModule } from '@angular/material/menu';
import { MatIconModule } from '@angular/material/icon';



interface Product {
  sgid: string;
  firstName: string;
  lastName: string;
  mailid: string;
  validFrom: string;
  validTo: string;
  userProfile: string;
  status:string;
}

@Component({
  selector: 'app-medical',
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
    MenuModule,
    DropdownModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatTableModule,
    MatPaginatorModule,
    MatMenuModule,
    MatIconModule


  ],
  providers: [ConfirmationService, MessageService],
  templateUrl: './medical.component.html',
  styleUrl: './medical.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush

})



export class MedicalComponent implements OnInit {
  @ViewChild('addUserDialog') addUserDialog!: TemplateRef<any>;
  items: MenuItem[] | undefined;
  registrationForm: FormGroup;
  isPopupOpen = false;
  visible: boolean = false;
  selectedRole: string = '';
  products: any[] = [];
  uniqueProducts: any[] = [];
  isEditMode: boolean = false;
  selectedProduct: any; 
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
  product: [];
  inputValue: string = '';
  displayPopup: boolean = false;
  data: any;
  isFirstRender: boolean | undefined;
  headerRendered: boolean | undefined;
  currentUser: any = null;
  menu: any;
  // uniqueProducts = [...]; 
  displayedColumns: string[] = ['sgid', 'name', 'mailid', 'validFrom', 'validTo', 'userProfile', 'actions', 'status'];
  dataSource = new MatTableDataSource<any>();

  @ViewChild(MatPaginator) paginator!: MatPaginator;


  constructor(
    private router: Router,private dialog: MatDialog,
    private http: HttpClient, private primengConfig: PrimeNGConfig, private cdr: ChangeDetectorRef,
    private _fb: FormBuilder, private _registrationService: RegistrationService, private confirmationService: ConfirmationService, private messageService: MessageService) {
    const currentDate = new Date();
    this.product = [];
    this.today = currentDate.toISOString().split('T')[0];
    this.registrationForm = this._fb.group({
      firstName: '',
      lastName: '',
      sgid: '',
      mailid: '',
      validFrom: '',
      validTo: '',
      userProfile: '',
    });

  }
 
  ngOnInit(): void {
    // this.loadData();

    this.uniqueProducts = [ ];
     
  this.dataSource.data = this.uniqueProducts;
  
    this.loadRegistrations();
    this.loadProducts();
    this.onTypeFilter(event);
    this.registrationForm = new FormGroup({
      firstName: new FormControl('', [Validators.required]),
      lastName: new FormControl('', [Validators.required]),
      sgid: new FormControl('', [Validators.required]),
      mailid: new FormControl('', [Validators.required]),
      validFrom: new FormControl('', [Validators.required]),
      validTo: new FormControl('', [Validators.required]),
      userProfile: new FormControl('', [Validators.required]),

    });
    setTimeout(() => {
      this.isFirstRender = false;
    }, 0);
    this.headerRendered = true;
    
  }
  onEdit(product: any) {
    this.registrationForm.patchValue({
      firstName: product.firstName,
      lastName: product.lastName,
      sgid: product.sgid,
      mailid: product.mailid,
      validFrom: product.validFrom,
      validTo: product.validTo,
      userProfile: product.userProfile
    });
    this.isEditMode = true;
    this.selectedProduct = product;
    // this.display = true;
    const dialogRef = this.dialog.open(this.addUserDialog, {
      width: '600px',
      position: { top: '5%', left: '27%' },
    });
  
    dialogRef.afterClosed().subscribe(() => {
      this.isPopupOpen = false;
    });
  }

  ngAfterViewInit() {
    this.dataSource.paginator = this.paginator;
  }

  
  loadRegistrations() {
    this._registrationService.getRegistrationList().subscribe({
      next: (data) => {
        this.uniqueProducts = data;
        this.dataSource.data = this.uniqueProducts;
      },
      error: (err) => console.error('Error fetching data:', err)
    });
  }

  onFormSubmit() {
    
    if (this.registrationForm.valid) {  
      if (this.isEditMode) {    
        this._registrationService.updateRegistration(this.selectedProduct.id, this.registrationForm.value).subscribe({
        next: (val: any) => {
            console.log('Product updated successfully:', val);
            alert('Updated Successfully');
            setTimeout(() => {
              window.location.reload();
            }, 2000);
            this.display = false;
          },
          error: (err: any) => {
            console.error(err);
          },
        });
} else {
        
        this._registrationService.addRegistration(this.registrationForm.value).subscribe({
          next: (val: any) => {
            alert('Registered Successfully');
            setTimeout(() => {
              window.location.reload();
            }, 2000);
          },
          error: (err: any) => {
            console.error(err);
          },
        });
      }
    }
  }
  
  onFormCancel() {
    this.registrationForm.reset();
    // this.isEditMode = true; 
    setTimeout(() => {
      window.location.reload();
    }, 2000);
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

  fileName = "ExcelSheet.xlsx";

  download() {
    // let data = document.getElementById("products_data");;
    if (!this.uniqueProducts || this.uniqueProducts.length === 0) {
      return;
    }
    const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(this.uniqueProducts);
    const workbook: XLSX.WorkBook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1');
    XLSX.writeFile(workbook, this.fileName)

  }
  loadProducts() {
    this._registrationService.getRegistrationList().subscribe(data => {
      this.products = data;
      this.filterUniqueProducts();
      this.exceldata = this._registrationService;
     
    });
  }
  onToggleSidebar() {
    this.sidebarExpanded = this.sidebarExpanded;
  }
  // fetchedData: any;
  // regionCount: number = 0;
  // scanIdCount: number = 0;
  // vulnerabilitie_count: number = 0;
  display: boolean = false;

  onclick() {
   
    this.isPopupOpen = true;
    const dialogRef = this.dialog.open(this.addUserDialog, {
      width: '600px',
      position: { top: '5%', bottom: '', left: '27%', right: '' },
     
    });

    dialogRef.afterClosed().subscribe(() => {
      this.isPopupOpen = false;
    });
  }
  

  submitted() {

    this.isPopupOpen = true;
  }

  cancel() {
    
    this.display = false;
    this.isPopupOpen = false;
    setTimeout(() => {
      window.location.reload();
    }, 1000);
  }


  filterUniqueProducts() {
    const uniqueSet = new Set();
    this.uniqueProducts = this.uniqueProducts.filter((value, index, self) =>
      index === self.findIndex((t) => (
        t.sgid === value.sgid
      ))
    );
    // this.uniqueProducts = this.products.filter(product => {
    //   const uniqueKey = `${product.sgid}-${product.firstName}-${product.lastName}-${product.mailid}-${product.validFrom}-${product.validTo}-${product.userProfile}`;
    //   if (uniqueSet.has(uniqueKey)) {
    //     return false;
    //   } else {
    //     uniqueSet.add(uniqueKey);
    //     return true;
    //   }
    // });
    console.log('Filtered unique products:', this.uniqueProducts);
  }
  // onTypeFilter(event: any) {
  //   if (!this.inputValue) {
      
  //     this.uniqueProducts = [...this.products];
  //   }else{
  //     this.uniqueProducts = this.products.filter((product: { sgid: { toString: () => string | any[]; }; firstName: string; lastName: string; mailid: string; validFrom: string; validTo: string; userProfile: string; status: string; }) => {
  //       console.log(this.uniqueProducts ,"this.uniqueProducts ")
  //       return (
  //         product.sgid.toString().includes(this.inputValue.toLowerCase()) ||
  //         product.firstName.toLowerCase().includes(this.inputValue.toLowerCase()) ||
  //         product.lastName.toLowerCase().includes(this.inputValue.toLowerCase()) ||
  //         product.mailid.toLowerCase().includes(this.inputValue.toLowerCase()) ||
  //         product.validFrom.toLowerCase().includes(this.inputValue.toLowerCase()) ||
  //         product.validTo.toLowerCase().includes(this.inputValue.toLowerCase()) ||
  //         product.userProfile.toLowerCase().includes(this.inputValue.toLowerCase()) 
  //       );
  //     });
  //   }
  //   this.dataSource.data = this.uniqueProducts;
    
  // }

  onTypeFilter(event: any) {
    const searchValue = this.inputValue?.toLowerCase() || '';
  
    if (!searchValue) {
      this.uniqueProducts = [...this.products];
    } else {
      this.uniqueProducts = this.products.filter(product => {
        const statusText = product.status === 'disabled' ? 'disabled' : 'active';
  
        return (
          product.sgid.toString().toLowerCase().includes(searchValue) ||
          product.firstName.toLowerCase().includes(searchValue) ||
          product.lastName.toLowerCase().includes(searchValue) ||
          product.mailid.toLowerCase().includes(searchValue) ||
          product.validFrom.toLowerCase().includes(searchValue) ||
          product.validTo.toLowerCase().includes(searchValue) ||
          product.userProfile.toLowerCase().includes(searchValue) ||
          statusText.includes(searchValue)
        );
      });
    }
  this.dataSource.data = this.uniqueProducts;
  }
  
  trackByHeader(index: number, column: any): string {
    return column.field;  // Unique identifier for each column (using the field)
  }
  columns = [
    { field: 'sgid', header: 'SG ID' },
    { field: 'firstName', header: 'Name' },
    { field: 'mailid', header: 'Mail ID' },
    { field: 'validFrom', header: 'Valid From' },
    { field: 'validTo', header: 'Valid To' },
    { field: 'userProfile', header: 'User Profile' },
    { field: 'action', header: 'Action' },
    { field: 'status', header: 'Status' },
  ];
 
  roles: string[] = [
    'Metriks Deployment Manager',
    'Metriks Deployment Engineer',
    'Matricks PLC Engineer',
    'Plant Manager',
    'plant management',
    'Plant Energy Champion',
    'Plant Process Champion',
    'Plant Automation Champion',
    'key users'
  ];

  rolesDropdown = this.roles.map(role => ({ label: role, value: role }));
  // options = [
  //   { label: 5, value: 5 },
  //   { label: 10, value: 10 },
  //   { label: 15, value: 15 },
  //   { label: 20, value: 20 }

  // ];
  // onPageChange2(event: PaginatorState) {
  //   this.first2 = event.first ?? 0;
  //   this.rows2 = event.rows ?? 21;
  //   // this.loadData();
  // }
  // loadData(): void {
  //   this.products = this.products.slice(this.first2, this.first2 + this.rows2);
  // }
 trackByProduct(index: number, product: any): number {
  if (this.isFirstRender) {
    return index;  
  }
  return 0; 
}
trackByColumn(index: number, item: any) {
  return item.field; 
}

disableUser(product: any) {
  const updatedProduct = { ...product, status: 'disabled' };

  this._registrationService.updateRegistration(product.id, updatedProduct).subscribe({
    next: () => {
      product.status = 'disabled'; 
      console.log(`User ${product.firstName} disabled.`);
      setTimeout(() => {
        window.location.reload();
      }, 1000);
    },
    error: (err) => {
      console.error('Failed to disable user:', err);
    }
  });
}

getMenuItems(product: any){
  const items = [
    {
      label: 'Edit',
      icon: 'pi pi-pencil',
      command: () => this.onEdit(product),
    },
    {
      label: 'Disable',
      icon: 'pi pi-pencil',
      command: () => this.disableUser(product),
    }
  ];
  return items;
}



}


