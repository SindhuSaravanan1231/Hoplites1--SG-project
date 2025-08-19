import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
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
import { FormGroup } from '@angular/forms';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-home',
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
  ],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css'
})

export class HomeComponent implements OnInit {

  products = [
    { id: 1, name: 'S.Sindhu', degree: 'B.Tech', specification: 'BIO' , location: 'Chennai' , phonenumber: 7810038744 },
    { id: 2, name: 'S.Ramya', degree: 'B.E', specification: 'IT' , location: 'Kancheepuram' , phonenumber: 78356245367 },
    { id: 3, name: 'S.Venkatesan', degree: 'B.E', specification: 'IT' , location: 'pondicherry' , phonenumber: 8976534526 },
    { id: 4, name: 'M.Sonika', degree: 'BBA', specification: 'GENERAL' , location: 'Chennai' , phonenumber: 9756432345 },
    { id: 5, name: 'S.Sumathi', degree: 'MBBS', specification: 'HART' , location: 'Chennai' , phonenumber: 9876543234 },
  ];
  
  sidebarExpanded = false;
  isSidebarOpen = false;
  headDropDetail: any;
  OverAllStsVulnerabilitiesDetail: any;
  connectedSGID: any;
  selectedRegion: string = '';
  selectedBusiness: string = '';
  dropdownDisabled: boolean = false;
  reportgroup!: FormGroup;
  options: { maintainAspectRatio: boolean; aspectRatio: number; plugins: { legend: { labels: { color: string; }; }; }; scales: { x: { ticks: { color: string; }; grid: { color: string; drawBorder: boolean; }; }; y: { ticks: { color: string; }; grid: { color: string; drawBorder: boolean; }; }; }; } | undefined;
  data: { labels: string[]; datasets: { label: string; data: number[]; fill: boolean; borderColor: string; tension: number; }[]; } | undefined;
  constructor(
    private router: Router,
    private http: HttpClient,private primengConfig: PrimeNGConfig,private cdr: ChangeDetectorRef) {
  
  }

  ngOnInit(): void {
   
    this.getDeviceScanDrpDetail('10_days');
    const documentStyle = getComputedStyle(document.documentElement);
    const textColor = documentStyle.getPropertyValue('--text-color');
    const textColorSecondary = documentStyle.getPropertyValue('--text-color-secondary');
    const surfaceBorder = documentStyle.getPropertyValue('--surface-border');

    this.http.post<any>('https://localhost:44356/api/Home/GetOverAllStatusDetail', {})
      .subscribe(response => {
        this.headDropDetail = response.response.ref1[0]; // Assign the value here
      });
    this.http.post<any>('https://localhost:44356/api/Home/GetOverAllStsVulnerabilitiesDetail', {})
      .subscribe(response => {
        this.OverAllStsVulnerabilitiesDetail = response.response.ref1[0];
      });

    this.http.get<any>('https://localhost:44356/api/Home/GetHeadDropDetail')
      .subscribe(response => {
        this.headDropDetail = response.response.ref1[0];
      });
    this.options = {
      maintainAspectRatio: false,
      aspectRatio: 0.6,
      plugins: {
        legend: {
          labels: {
            color: textColor
          }
        }
      },
      scales: {
        x: {

          ticks: {
            color: textColorSecondary
          },
          grid: {
            color: surfaceBorder,
            drawBorder: false
          }
        },
        y: {

          ticks: {
            color: textColorSecondary
          },
          grid: {
            color: surfaceBorder,
            drawBorder: false
          }
        }
      }
    };


    const inputString = document.cookie
    if (inputString == null || inputString == undefined) {
      this.connectedSGID = "";
    }
    else {
      localStorage.removeItem('userdata');
      localStorage.setItem('userdata', inputString.replace("SESSIONID=", "").toString());
    }
    this.primengConfig.ripple = true;
    const selectedRegion = localStorage.getItem('region');
    const selectedBusiness = localStorage.getItem('business');
    
    if (selectedRegion && selectedBusiness) {
      this.selectedRegion = selectedRegion;
      this.selectedBusiness = selectedBusiness;
      this.reportgroup.patchValue({
        region: selectedRegion,
        business: selectedBusiness
      });
      this.dropdownDisabled = true;
    }

  }

  
  onToggleSidebar() {
    this.sidebarExpanded = !this.sidebarExpanded;
  }

  
  fetchedData: any;
  regionCount: number = 0;
  scanIdCount: number = 0;
  vulnerabilitie_count: number = 0;
  

  fetchData(flag: string): void {
    this.http.post<any>('https://localhost:44356/api/Home/GettymsyncDetail', { "flag": flag })
      .subscribe(
        (response) => {
          this.fetchedData = response;
          this.fetchData1(flag);
          this.regionCount = this.fetchedData.response.ref1[0].region_count;
          this.scanIdCount = this.fetchedData.response.ref1[0].scanid_count;
        },
        (error) => {
          console.error('Error fetching data:', error);
        }
      );
  }

  onDurationChange(event: any): void {
    const selectedValue = event?.target?.value; // Null check added
    if (selectedValue) {
      this.getDeviceScanDrpDetail(selectedValue)
    } else {
      console.error('No value selected.');
    }
  }
  onDurationChangenew(event: any): void {
    const selectedValue = event?.target?.value; // Null check added
    if (selectedValue) {
      this.getBusinessDrpDetail(selectedValue)
    } else {
      console.error('No value selected.');
    }
  }


  chatfetchData(flag: string): void {
    this.getBusinessDrpDetail(flag);
  }

  private getBusinessDrpDetail(flag: string): void {
    const requestBody = { flag: flag };
    this.http.post<any>('https://localhost:44356/api/Home/GetBusinessdrpDetail', requestBody)
      .subscribe(
        (deviceScanDrpResponse) => {
          console.log(deviceScanDrpResponse,"deviceScanDrpResponse")
          
          this.http.post<any>('https://localhost:44356/api/Home/GetBusinessdrpDetail',requestBody)
          .subscribe(
            (threatResponse) => {
              this.prepareChartData(deviceScanDrpResponse.response.dt.ref1, [], threatResponse.response.dt1.ref1)
            }
          )
         
        },
        (error) => {
          console.error('Error fetching device scan drp data:', error);
        }
      );
  }


  fetchData1(flag: string): void {
    console.log(this.fetchData1, 'testing');
    this.http.post<any>('https://localhost:44356/api/Home/GetvulnerabilitiesDetail', { "flag": flag })
      .subscribe(
        (response) => {
          this.fetchedData = response;
          this.vulnerabilitie_count = this.fetchedData.response.ref1[0].vulnerabilitie_count;
        },
        (error) => {
          console.error('Error fetching data:', error);
        }
      );
  }


  private getDeviceScanDrpDetail(flag: string, deviceScanDrpResponse?: any): void {
    const requestBody = { flag: flag };
    this.http.post<any>('https://localhost:44356/api/Home/GetdevicescandrpDetail', requestBody)
      .subscribe(
        (deviceScanResponse) => {
          console.log(deviceScanResponse,"this.deviceScanResponse")
          this.http.post<any>('https://localhost:44356/api/Home/GetdevicevulnoDetail',requestBody)
          .subscribe(
            (threatResponse) => {
              console.log(threatResponse,"this.threatResponse")
              this.prepareChartData(deviceScanResponse.response.ref1, [], threatResponse.response.ref1)
            }
          )
          //this.getDeviceVulnoDetail(flag, deviceScanDrpResponse, deviceScanResponse);
        },
        (error) => {
          console.error('Error fetching device scan data:', error);
        }
      );
  }

  prepareChartData(deviceScanDrpData: any[], deviceScanData: any[], threatData: any[]): void {
    const labels: string[] = [];
    const devicesScannedData: number[] = [];
    const threatDataArray: number[] = [];
    const devicesscandrpdata: number[] = [];

    const groupedDeviceData = deviceScanDrpData.reduce((acc, curr) => {
      const date = curr.date.split('T')[0];
      if (!acc[date]) {
        acc[date] = {
          devicesScannedCount: 0,
          scanIds: []
        };
      }
      acc[date].devicesScannedCount++;
      acc[date].scanIds.push(curr.scanid);
      return acc;
    }, {});

    const groupedThreatData = threatData.reduce((acc, curr) => {
      const date = curr.date.split('T')[0];
      if (!acc[date]) {
        acc[date] = 0;
      }
      acc[date] += curr.vulno;
      return acc;
    }, {});

    for (const date in groupedDeviceData) {
      if (groupedDeviceData.hasOwnProperty(date)) {
        labels.push(date);
        devicesScannedData.push(groupedDeviceData[date].scanIds[0]);
        threatDataArray.push(groupedThreatData[date] || 0);
        devicesscandrpdata.push(groupedDeviceData[date].scanIds[0]);
      }
    }

    this.data = {
      labels: labels,
      datasets: [
        {
          label: 'Devices Scanned',
          data: devicesscandrpdata,
          fill: false,
          borderColor: document.documentElement.style.getPropertyValue('--red-500'),
          tension: 0.4
        },
        {
          label: 'Threat',
          data: threatDataArray,
          fill: false,
          borderColor: document.documentElement.style.getPropertyValue('--green-500'),
          tension: 0.4
        }
      ]
    };

    this.cdr.detectChanges(); 
  }
}
