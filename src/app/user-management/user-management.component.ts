import { Component, OnInit } from '@angular/core';
import { HeaderComponent } from '../layout/header/header.component';
import { SideBarComponent } from '../layout/side-bar/side-bar.component';
import { FooterComponent } from '../layout/footer/footer.component';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { CommonService } from '../service/common.service';
import { Table, TableModule } from 'primeng/table';
import { DropdownModule } from 'primeng/dropdown';
import { FormsModule } from '@angular/forms';
import { DialogModule } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { CommonModule } from '@angular/common';
import { PrimengTableProperties } from '../model/primeng.model';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
interface DropdownResponse {
  status: string;
  response: {
    ref1: Business[];
    ref2: Region[];
    ref3: Site[];
    ref4:Country[];
  };
}
interface Business {
  business: string;
}

interface Region {
  region: string;
}

interface Site {
  site: string;
}

interface Country {
  country: string;
}

@Component({
  selector: 'app-user-management',
  standalone: true,
  imports: [
    HeaderComponent,
    SideBarComponent,
    FooterComponent,
    TableModule,
    DropdownModule,
    FormsModule,
    DialogModule,
    ButtonModule,
    InputTextModule,
    CommonModule,
    ToastModule
  ],
  providers: [MessageService],
  templateUrl: './user-management.component.html',
  styleUrl: './user-management.component.css'
})
export class UserManagementComponent implements OnInit {
  sidebarExpanded: boolean = false;
  public pgProperties = new PrimengTableProperties();
  data: any[];
  selectedRole: string;
  inputValue: string = '';
  filteredData: any[] = [];
  roles: string[] = JSON.parse(localStorage.getItem('roles') || '[]');
  cols: any[] = [ // Replace with your actual column definitions
  { field: 'lastupdate', header: 'Last Update' },
  { field: 'sgid', header: 'SGID' },
  { field: 'role', header: 'Role' },
  { field: 'region', header: 'Region' },
  { field: 'business', header: 'Business' },
  { field: 'country', header: 'Country' },
  { field: 'sites', header: 'Sites' },
];
globalFilterFields: string[] = this.cols.map(col => col.field);
  displayDialog: boolean = false;
  visible: boolean= false;
  sgids: string = '';
  username: string = '';
  region: string = '';
  business: string = '';
  selecteduserRole: string = '';
  contributorType: string = '';
  selectedAdminRole: string;
  businesses: any[] = [];
  regions: any[] = [];
  countrys: any[] = [];
  sites: any[] = [];
  selectedcountry: any;
  dropdownDisabled = false;
  regionDetail: any;
  descriptions: string[] = [];
  selectedDescription: any;
  Topform: FormGroup;


constructor(
  private http: HttpClient,private commonservice:CommonService, private formBuilder: FormBuilder,private MessageService:MessageService
) {
  this.data = [
    { SGID: 'M6148675',Role:'Admin',MappedSite : '22.03.04.01',DeviceID:'PE34RT43',LastUpdate:'20 Feb 2022 | 12:54:00 PM' },
    // Add more data objects as needed
  ];
  this.selectedRole = '';
  this.contributorType = '';
  this.selectedAdminRole = '';
  this.sgids = '';  
  this.username = '';  
  this.region = '';  
  this.business = '';
  this.Topform = this.formBuilder.group({
    sgids: ['', [Validators.required]],
    username: ['', [Validators.required]],
    region: ['', [Validators.required]],
    selectedRole:['', [Validators.required]],
  });
}

  ngOnInit(): void {
    this.fetchData();
    this.fetchDropdownData();
    this.checkIfCountryAdmin();
    this.checkIfBusinessAdmin();
    this.checkIfRegionAdmin();
    this.checkIfSiteAdmin();
    this.globalFilterFields = this.cols.map(col => col.field);
    var gettherole = localStorage.getItem('role')
    console.log(gettherole,"gettherole");
    this.selectedRegion = localStorage.getItem('region') || '';
    if (this.selectedRegion) {
      this.dropdownDisabled = true;
    }
  }
  
  filterData(event: any) {
    const filterValue = event.target.value.toLowerCase();
    this.filteredData = this.data.filter(item => {
      return this.globalFilterFields.some(field => {
        return item[field].toString().toLowerCase().includes(filterValue);
      });
    });
  }

  isAdminRole(): boolean {
    const gettherole = localStorage.getItem('role');
    if (!gettherole) {
        return false; // If no role is stored, return false
    }

    // Define your admin roles
    const adminRoles: string[] = ['BU Admin', 'Country Admin', 'Region Admin', 'Site Admin', 'Area Admin'];
    
    // Check if the stored role matches any admin role
    return adminRoles.includes(gettherole);
}
checkIfCountryAdmin(): boolean {
  const role = localStorage.getItem('role');
  return role === 'Country Admin';
}
checkIfBusinessAdmin(): boolean {
  const role = localStorage.getItem('role');
  return role === 'BU Admin';
}
checkIfRegionAdmin(): boolean {
  const role = localStorage.getItem('role');
  return role === 'Region Admin';
}
checkIfSiteAdmin(): boolean {
  const role = localStorage.getItem('role');
  return role === 'Site Admin';
}
  // selectRole(role: string) {
  //   this.selectedRole = role;
  //   this.contributorType = ''; 
  //   this.selectedAdminRole = ''; 
  // }
  selectRole(event: Event): void {
    const target = event.target as HTMLSelectElement;
    this.selectedRole = target.value;
    console.log('Selected role:', this.selectedRole);
      this.contributorType = '';
      this.selectedAdminRole = '';
    }
  sendUserData() {
    this.Topform.value.sgids= this.sgids;
    this.Topform.value.username=this.username;
    this.Topform.value.region=this.selectedRegion;
    this.Topform.value.selectedRole=this.selectedRole;
    if(this.Topform.value.sgids== null||this.Topform.value.sgids == ''||this.Topform.value.sgids== undefined ){
      this.showInfoMessage();
      return;
    }
    if( this.Topform.value.username == null|| this.Topform.value.username == ''|| this.Topform.value.username== undefined ){
      this.showInfoMessage();
      return;
    }
    if( this.Topform.value.region == null|| this.Topform.value.region == ''|| this.Topform.value.region == undefined ){
      this.showInfoMessage();
      return;
    }
    if( this.Topform.value.selectedRole == null|| this.Topform.value.selectedRole == ''|| this.Topform.value.selectedRole == undefined ){
      // this.commonservice.ShowToaster('Please select the role', 'f');
      return;
    }
    const roleToSend = this.selectedRole === 'Contributor' ? (this.contributorType === 'Add Contributor' ? this.selectedAdminRole : this.contributorType) : this.selectedRole;
    const userData = {
      sgids: this.sgids,
      username: this.username,
      regio: this.selectedRegion,
      busines: this.selectedBusiness,
      countrys:this.selectedcountry,
      site:this.selectedsites,
      role: roleToSend
    };
    console.log(userData,"userdata");
    this.commonservice.insertUserDetails(userData).subscribe(
      response => {
        console.log('Data insert successfully:', response);
        this.showSuccessMessage();
        setTimeout(() => {
          window.location.reload();
        }, 2000);
      },
      error => {
        console.error('Error sending data:', error);
      }
    );
  }
  showSuccessMessage() {
     this.MessageService.add({ severity: 'success', summary: 'Success', detail: 'Data inserted successfully.' });
}
// showInfoMessage() {
//   this.MessageService.add({ severity: 'error', summary: 'Error', detail: 'Please fill SGID,Name,Region,Role.' });
// }
showInfoMessage() {
  this.MessageService.clear(); // Clear any previous messages

  if (!this.sgids) {
    this.MessageService.add({ severity: 'error', summary: 'Error', detail: 'SGID is required.' });
  }

  if (!this.username) {
    this.MessageService.add({ severity: 'error', summary: 'Error', detail: 'Name is required.' });
  }

  if (!this.selectedRegion) {
    this.MessageService.add({ severity: 'error', summary: 'Error', detail: 'Region is required.' });
  }

  if (!this.selectedRole) {
    this.MessageService.add({ severity: 'error', summary: 'Error', detail: 'Role is required.' });
  }
}
fetchDropdownData() {
  const requestData = {};
  this.http.post<DropdownResponse>('https://localhost:44356/api/UserManagement/GetuserdropdownDetail', requestData)
    .subscribe(response => {
     this.getUserRegionDetail(this.selectedRegion);
      if (response.status === 'Success') { 
        this.businesses = response.response.ref1.map((item: Business) => ({ label: item.business, value: item.business }));
        this.regions = response.response.ref2.map((item: Region) => ({ label: item.region, value: item.region }));
        this.sites = response.response.ref3.map((item: Site) => ({ label: item.site, value: item.site }));
        this.countrys = response.response.ref4.map((item: Country) => ({ label: item.country, value: item.country }));
      } else {
        console.error('Error in response status', response.status);
      }
    }, error => {
      console.error('Error fetching dropdown data', error);
    });
}
selectedBusiness: any;
selectedRegion:any;
selectedsites:any;
  fetchData() {
    const body = {}; // Add your request body if needed
    this.http.post<any>('https://localhost:44356/api/UserManagement/Getusermanagetable_Detail', body)
      .subscribe(response => {
        if (response.status === 'Success') {
          this.data = response.response.ref1;
          this.filteredData = [...this.data]; 
        }
      });
  }
  onToggleSidebar() {
    this.sidebarExpanded = !this.sidebarExpanded;
  }
  onclickadd($event: any) {
    this.displayDialog = true;
  }
  onclickContributor($event: any) {
    this.visible = true ;
  }
  onclick($event: any) {
    this.visible = false ;
  }
  // selectRole(role: string) {
  //   this.selectedRole = role;
  // }
  closeDialog() {
    this.displayDialog = false; 
  }
  getUserRegionDetail(region: string): void {
    console.log(region,'testing')
    this.commonservice.getUserRegionDetail(region).subscribe(
      descriptions => {
        if(region!=''){
          this.descriptions = descriptions;
        }
        else
        {
          this.descriptions=this.countrys
        }       
      },
      error => {
        console.error('There was an error!', error);
      }
    );
  }

}
