import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { HeaderComponent } from '../layout/header/header.component';
import { SideBarComponent } from '../layout/side-bar/side-bar.component';
import { FooterComponent } from '../layout/footer/footer.component';
import { CommonModule } from '@angular/common';
import { DropdownModule } from 'primeng/dropdown';
import { FormBuilder, FormGroup, FormsModule } from '@angular/forms';
import { DialogModule } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
import { HttpClient } from '@angular/common/http';
import * as XLSX from 'xlsx';
import { ReactiveFormsModule } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
export interface DropdownResponse {
  status: string;
  response: {
    ref1: { device_id: number }[];
    ref2: { description: string }[];
    ref3:{ description: string }[];
  };
}

interface ScanReportResponse {
  status: string;
  response: {
    ref1: {
      scanid: number;
      deviceid: number;
      antivirusversion: string;
      noOfthreads: number;
      site:string;
      business:string;
      country:string;
      sitecode: string;
      typeofthreats: string;
      scandate: string;
    }[];
    ref1_1: {
      hostname: string;
      device_id: number;
      no_of_threads: number;
    }[];
  };
}
@Component({
  selector: 'app-scanreport',
  standalone: true,
  imports: [
    HeaderComponent,
    FooterComponent,
    SideBarComponent,
    CommonModule,
    DropdownModule,
    FormsModule,
    DialogModule,
    ButtonModule,
    FormsModule,
    ReactiveFormsModule,
    TableModule,
    ToastModule
  ],
  providers: [MessageService],
  templateUrl: './scanreport.component.html',
  styleUrl: './scanreport.component.css'
})
export class ScanreportComponent implements OnInit{

  Topform: FormGroup | undefined;
  data: any[]=[];
  fetchedScanReport: any;
  reportgroup:FormGroup;
  insertdata: unknown[] | undefined;
  dropdownOptions: any[] = [
  { label: 'Glass', value: 'Glass' },
  { label: 'SEFPRO', value: 'SEFPRO' },
  { label: 'Weber', value: 'Weber' }];
  selectedOptions: string[] = [];
  @Output() exceldownload = new EventEmitter<any>();
  cols: any[] = [
    { field: 'scandate', header: 'ScanDate' },
    { field: 'deviceid', header: 'DeviceID' },
    { field: 'hostname', header: 'HostName' },
    { field: 'no_of_threads', header: 'No.of_Threats' },
    { field: 'country', header: 'Country' },
    { field: 'business', header: 'Business' },
    { field: 'site', header: 'Site' },
  ];
  
  visible: boolean = false;
  deviceIds: { label: string; value: number; }[] | undefined;
  regions: { label: string; value: string; }[] | undefined;
  exceldata: any;
  business: any;
  dropdownDisabled = false;
  sidebarExpanded: boolean = false;

  constructor(
    private formBuilder: FormBuilder,
    private http: HttpClient,
    private MessageService:MessageService
  ) {
    this.Topform = this.formBuilder.group({
      SiteCode: [''],

    });
    this.data = [
      { assetid: 'PF46E7RT', hostname: 'L08LTChe0009', ipaddress: '192.168.01', deviceid: 'PF46E7RT', antivirusversion: '22.03.04.01', noOfthreads: '01', typeofthreats: 'Trojan', scandate: '20 Feb 2022 | 12:54:00 PM', sitecode: 'IN1234', division: 'Hanover', region: 'Germany', },
    ];
    this.reportgroup = this.formBuilder.group
    ({
      fromdate: [''],
      todate: [''],
      deviceid: [''],
      business: [''],
      region: ['']
    });

  }
    ngOnInit(): void {
      this.fetchDropdownData();
      const selectedRegion = localStorage.getItem('region');
      const selectedBusiness = localStorage.getItem('business');
      if (selectedRegion && selectedBusiness) {
        this.reportgroup.patchValue({
          region: selectedRegion,
          business: selectedBusiness
        });
        this.dropdownDisabled = true;
      }
    }
    selectedbusiness: any;
    selectedregions: any;
    selecteddeviceIds: any;
  
    fetchDropdownData() {
      const apiUrl = 'https://localhost:44356/api/ScanReport/GetScanreportdrp_Detail';
      this.http.post<DropdownResponse>(apiUrl, {}).subscribe(response => {
        if (response.status === 'Success') {
          this.deviceIds = response.response.ref1.map(item => ({ label: item.device_id.toString(), value: item.device_id }));
          this.regions = response.response.ref2.map(item => ({ label: item.description, value: item.description }));
          this.business = response.response.ref3.map(item => ({ label: item.description, value: item.description }));
          
          const selectedRegion = localStorage.getItem('region');
          const selectedBusiness = localStorage.getItem('business');
          
          if (selectedRegion) {
            this.reportgroup.controls['region'].setValue(selectedRegion);
          }
          if (selectedBusiness) {
            this.reportgroup.controls['business'].setValue(selectedBusiness);
          }
        } else {
          console.error('Error in response status', response.status);
        }
      }, error => {
        console.error('Error fetching dropdown data', error);
      });
    }
    showErrorMessage() {
       this.MessageService.add({ severity: 'error', summary: 'Error', detail: 'No Data Found.' });
      this.fetchedScanReport=[]
  
  }
    fetchScanReport(): void {
      const input={   
        fromdate:this.reportgroup.controls['fromdate'].value,
        todate:this.reportgroup.controls['todate'].value,
        devid:(this.reportgroup.controls['deviceid'].value)? this.reportgroup.controls['deviceid'].value:undefined,
        business: (this.reportgroup.controls['business'].value)? this.reportgroup.controls['business'].value:"",   
        region: (this.reportgroup.controls['region'].value)? this.reportgroup.controls['region'].value:"",   
      }
  
  
      this.http.post<ScanReportResponse>('https://localhost:44356/api/ScanReport/GetScanreport_details', input)
    .subscribe(
      (response) => {
        if (response && response.status === 'Success' && response.response.ref1.length>0) {
          const combinedData = response.response.ref1.map((item, index) => {
            const ref1_1Item = response.response.ref1_1[index] || {};
            return {
              scandate: item.scandate,
              scanid: item.scanid,
              deviceid: item.deviceid,
              country: item.country,
              business: item.business,
              site: item.site,
              hostname: ref1_1Item.hostname,
              no_of_threads: ref1_1Item.no_of_threads
            };
          });
          this.fetchedScanReport = combinedData;
          this.exceldata = combinedData;
        } else {
          console.error('Error fetching scan report data:', response);
          this.showErrorMessage();
        }
      },
      (error) => {
        console.error('Error fetching scan report data:', error);
      }
    );
  
    }
    onToggleSidebar() {
      this.sidebarExpanded = !this.sidebarExpanded;
    }
    onclickView($event: any) {
  const input={
    fromdate:this.reportgroup.controls['fromdate'].value,
    todate:this.reportgroup.controls['todate'].value,
    devid:this.reportgroup.controls['deviceid'].value,
    business:this.reportgroup.controls['business'].value.value,
    region:this.reportgroup.controls['region'].value,
  }
      this.visible = !this.visible;
    }
    download() {
      let data = this.exceldata;
      const currentDate = new Date();
      const formattedDate = currentDate.toLocaleString('en-GB', {
        day: '2-digit',
        month: '2-digit',
        year: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
        timeZone: 'Asia/Kolkata'
      }).replace(/\//g, '_').replace(', ', ' ');
      const fileName = `ScanReportDetails-${formattedDate}`;
      const workbook: XLSX.WorkBook = XLSX.utils.book_new();
      const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(data);
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Data');
      const excelBuffer: any = XLSX.write(workbook, {
        bookType: 'xlsx',
        type: 'array',
      });
  
      // Save the file with given file name
      const blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      this.saveAs(blob, fileName + '.xlsx');
    }
    saveAs(buffer: any, fileName: string): void {
      const data: Blob = new Blob([buffer], { type: 'application/octet-stream' });
      const url = window.URL.createObjectURL(data);
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName + '.xlsx';
      link.click();
    }
    onFileChange(event: any) {
      const file = event.target.files[0];
      const reader = new FileReader();
  
      reader.onload = (e: any) => {
        const fileData = e.target.result;
        // You can process the Excel data here.
        const workbook = XLSX.read(fileData, { type: 'binary' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
  
        // Now you can access the data in the worksheet
        const excelData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
       this.insertdata =  excelData.slice(1);
      }; 
      reader.readAsBinaryString(file);
    }
    download1(event: any) {
      this.exceldata = event;
    }
    updateDropdownOptions(event: any) {
      this.selectedOptions = event.value;
    }
}
