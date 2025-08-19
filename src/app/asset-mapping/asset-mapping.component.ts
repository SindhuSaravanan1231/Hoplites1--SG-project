import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { SideBarComponent } from '../layout/side-bar/side-bar.component';
import { FooterComponent } from '../layout/footer/footer.component';
import { CommonModule } from '@angular/common';
import { HeaderComponent } from '../layout/header/header.component';
import { TableModule } from 'primeng/table';
import { Table } from 'primeng/table';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { CommonService, SiteDetailsUpdateRequest } from '../service/common.service';
import { PrimengTableProperties } from '../model/primeng.model';
import { DropdownModule } from 'primeng/dropdown';
import { FormsModule } from '@angular/forms';
import { DialogModule } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
 
interface DropdownResponse {
  status: string;
  response: {
    ref1: Business[];
    ref2: Region[];
    ref3: Site[];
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
 
 
 
@Component({
  selector: 'app-asset-mapping',
  standalone: true,
  imports: [
    SideBarComponent,
    FooterComponent,
    CommonModule,
    HeaderComponent,
    TableModule,
    DropdownModule,
    FormsModule,
    DialogModule,
    InputTextModule,
    ButtonModule,
    ToastModule
  ],
  providers: [MessageService],
  templateUrl: './asset-mapping.component.html',
  styleUrl: './asset-mapping.component.css'
})
export class AssetMappingComponent implements OnInit {
 
  strokeDashoffset: number = 0;
  countdown: number = 10;
  sidebarExpanded: boolean = false;
  public pgProperties = new PrimengTableProperties();
  businesses: any[] = [];
  selectedBusiness: any;
  cols: any[] = [
    { field: 'Lastsynced', header: 'Last synced' },
    { field: 'Business', header: 'Business' },
    { field: 'Region', header: 'Region' },
    { field: 'SubRegion', header: 'Sub-region' },
    { field: 'Sites', header: 'Sites' },
    { field: 'DeviceID', header: 'Device ID' },
    { field: 'SoftwareVersion', header: 'Software version' },
    { field: 'AntivirusVersion', header: 'Antivirus version' },
    { field: 'action', header: 'Action' },
  ];
  data: any[];
  countvisible: boolean = false;
  visible: boolean = false;
  displayDialog: boolean = false;
  displayupdate: boolean = false;
  inventoryfilter: any;
  inputValue: string = '';
  siteCodes: { site_code: string, description: string }[] = [];
  devices: any[] = [];
  selectedDevice: any;
  regions: any[] = [];
  sites: any[] = [];
  device_id: number | undefined;
  Filterdevices: any[] | undefined; // Assuming devices is an array of objects
  filteredDevices: any[] = [];
  searchBarinputValue: string | undefined;
  version_no: string | undefined;
  deviceIds: number[] = [];
  versionNos: string[] = [];
  version_nos: string | undefined;
  deviceList: any;
  updateselectedDevice: any;
  selectedVersion: string | undefined; // Variable to hold the selected version
  selectedDeviceId: number | undefined;
  isSiteCodeSelected: boolean = false;
  selectedSiteCode: any;
  serialNumber: string | undefined;
  selectedSiteDescription: any = '';
  filesAndFolders: any[] = [];
  siteDetails: any[] = [];
  metadata: any;
  deviceID: string | undefined;
  softwareVersion: string | undefined;
  errorOccurred: boolean = false;
  serialNo:string | undefined;
  selectedSite: { site_code: string; description: string; } | undefined;
  siteBusinessDetails: any[] | undefined;
  selectedUpdateBusiness: any;
  loading: boolean = false;
  updateloading: boolean = false;
  dropdownDisabled = false;
  selectedFile: File | null = null;
  chunkSize = 5 * 1024 * 1024; // 5 MB
  metadataResponse: any;
  isLoading: boolean = false;
role: string = '';
filteredRegions: Region[] = [];
storedRegion: string = '';
isFolderEmpty: boolean = false;
selectedRegion: any;
selectedsites: any;
siteId: string = '';
selectedSiteId: string = '';
filteredSiteCodes: { site_code: string, description: string }[] = [];
 
apiUrl = 'https://localhost:44356/api/File/Updatefiles';
 
 
 
  constructor(
     private commenservice: CommonService, private http: HttpClient,private messageservice:MessageService
  ) {
    this.data = [
      { Business: 'Sekurit', Region: 'Germany', SubRegion: 'Hanover', Sites: 'IN2345', DeviceID: 'PE34RT43', SoftwareVersion: '23.04.05.02', AntivirusVersion: '22.03.04.01', Lastsynced: '12/27/2023' },
      { Business: 'Glass', Region: 'india', SubRegion: 'Hanover', Sites: 'IN2346', DeviceID: 'PE34RT44', SoftwareVersion: '23.04.05.03', AntivirusVersion: '22.03.04.02', Lastsynced: '12/28/2023' },
    ];
  }
  ngOnInit(): void {
     this.fetchData();
    this.fetchDropdownData();
    const requestData = {};
    this.role = localStorage.getItem('role') || '';
    // Set the dropdownDisabled property based on the role
    this.BasedOnRole();
    const LocalBusiness = localStorage.getItem('business');
    console.log("LocalBusiness",LocalBusiness)
  const storedRegion = localStorage.getItem('region');
  console.log(storedRegion, "storedRegion");
    this.http.post<DropdownResponse>('https://localhost:44356/api/AssetMapping/GetDropdown_Detail', requestData)
    .subscribe(response => {
      if (response.status === 'Success') {
        this.businesses = response.response.ref1.map((item: Business) => ({ label: item.business, value: item.business }));
        console.log(" this.businesses", this.businesses)
        this.regions = response.response.ref2.map((item: Region) => ({ label: item.region, value: item.region }));
        console.log(" this.regions", this.regions)
        this.sites = response.response.ref3.map((item: Site) => ({ label: item.site, value: item.site }));
      } else {
        console.error('Error in response status', response.status);
      }
    }, error => {
      console.error('Error fetching dropdown data', error);
    });
    this.fetchFilesAndFolders();
    this.fetchDeviceIdAndVersionNo().subscribe(
      data => {
        this.deviceIds = data.device_ids;
        this.versionNos = data.version_nos;
      },
      error => {
        console.error('Error fetching data:', error);
      }
    );
    // Fetch the siteCode in the sitecode master Table
    this.commenservice.getSiteCodeMaster().subscribe(data => {
      if (data.status === 'Success') {
        this.siteCodes = data.response;
        console.log(this.siteCodes, "this.siteCodes")
        this.filteredSiteCodes = this.siteCodes.slice(0, 50);
        console.log(this.filteredSiteCodes,'this.filteredSiteCodes')
      }
    });
    this.commenservice.getBusinessDetails().subscribe(
      data => {
        this.siteBusinessDetails = data;
      },
      error => {
        console.error('Error fetching business details:', error);
      }
    );
    this.commenservice.getSiteDetails().subscribe(
      data => {
        this.siteDetails = data;
      },
      error => {
        console.error('Error fetching site details:', error);
      }
    );
 
   
  setTimeout(() => {
    console.log("this.regions", this.regions);
    if (storedRegion) {
   
      this.selectedRegion = this.regions.find(region => region.label === storedRegion);
      this.selectedBusiness = this.businesses.find(businesses => businesses.label === LocalBusiness)
      console.log(this.selectedBusiness, "selectedBusiness");
    }
    this.filterDevices();
     this.filterDevicesByStoredRegion();
    this.BasedOnRole();
  }, 1000);
  }
 
 
 
  downloadDeviceData(siteId: string) {
    this.http.get(`https://localhost:44356/api/FileProcessing/${siteId}`, { responseType: 'blob' }).subscribe(blob => {
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${siteId}.json`; // This will use the siteId as the filename
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
    });
  }
 
  updateSerialNumber() {
    if (!this.selectedSiteId) {
      alert('Please enter a site ID.');
      return;
    }
    this.isLoading = true;
    this.commenservice.downloadFiles(this.selectedSiteId).subscribe(blob => {
      this.downloadFile(blob, 'files.zip');
      this.isLoading = false;
    }, error => {
      console.error('Download failed', error);
      this.isLoading = false;
    });
  }
 
 
 
  handleAddButtonClick() {
    alert('Please select a folder containing the metadata.json file.');
    setTimeout(() => {
      this.triggerFileInput();
    }, 0);
  }
 
  triggerFileInput() {
    alert('Please select a Device document');
    const fileInput = document.getElementById('fileInput') as HTMLInputElement;
    console.log(fileInput,"fileInput")
    fileInput.click();
  }
 
  onFolderSelected(event: any) {
    console.log(event,"event")
    const files = event.target.files;
    this.findMetadataJson(files);
  }
 
  private findMetadataJson(files: FileList) {
    console.log(files,"files")
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (file.name === 'metadata.json') {
        debugger
        this.processMetadataJson(file);
        break;
      }
    }
  }
 
  private processMetadataJson(file: File) {
    const reader = new FileReader();
    reader.onload = (e: any) => {
      const jsonString = e.target.result;
      try {
        const jsonData = JSON.parse(jsonString);
        console.log('Parsed JSON Data:', jsonData); // Add this line to verify JSON parsing
        this.commenservice.sendMetadataJson(JSON.stringify(jsonData)).subscribe(
          response => {
            this.metadataResponse = response;
            this.displayupdate = true;
          },
          error => {
            console.error('Error sending data', error);
          }
        );
      } catch (error) {
        console.error('Error parsing JSON', error);
      }
    };
    reader.readAsText(file);
  }
 
  openFileManager() {
    const input = document.querySelector('input[type="file"]') as HTMLInputElement;
    input.click();
  }
 
 
  onSiteCodeChange(event: { value: string; }) {
    if (event.value) {
      this.selectedSiteCode = this.siteCodes.find(code => code.description === event.value);
      console.log("Matching Site Code Object:", this.selectedSiteCode);
      this.isSiteCodeSelected = true;
    } else {
      this.isSiteCodeSelected = false;
    }
  }
 onFilter(event: any) {
    const query = event.filter.trim().toLowerCase();
    if (query) {
      // Filter site codes based on user input
      this.filteredSiteCodes = this.siteCodes.filter(siteCode => siteCode.site_code.toLowerCase().includes(query));
    } else {
      // If no query, show the first 50 site codes
      this.filteredSiteCodes = this.siteCodes.slice(0, 50);
    }
  }
 
  oonFilter(event: any) {
    const query = event.filter.trim().toLowerCase();
    if (query) {
      this.filteredSiteCodes = this.siteCodes.filter(siteCode => siteCode.site_code.toLowerCase().includes(query));
    } else {
      this.filteredSiteCodes = this.siteCodes.slice(0, 50);
    }
  }
  BasedOnRole() {
    if (this.role === "Country Admin" || this.role === "BU Admin" || this.role ==="Region Admin" || this.role ==="Site Admin") {
      this.dropdownDisabled = true;
    } else if (this.role === "Global Admin") {
      this.dropdownDisabled = false;
    }
    console.log(`Role: ${this.role}, Dropdown Disabled: ${this.dropdownDisabled}`);
  }
 
 
  onSubmit() {
    if (this.selectedSiteId && this.metadataResponse && this.metadataResponse.deviceID) {
      this.isLoading = true;
      const deviceId = this.metadataResponse.deviceID;
      const siteId = this.selectedSiteId;
      const url = `${this.apiUrl}?siteId=${encodeURIComponent(siteId)}&deviceId=${encodeURIComponent(deviceId)}`;
      this.http.get(url, { responseType: 'blob' }).subscribe(response => {
        this.downloadFile(response, `${deviceId}_update.zip`);
        this.isLoading = false;
      }, error => {
        console.error('Error occurred while updating files', error);
      });
    } else {
      console.error('Site ID or Device ID is missing');
    }
  }
 
  downloadFile(data: Blob, filename: string) {
    const blob = new Blob([data], { type: 'application/zip' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
  }
 
  updateSiteDetails() {
    if (this.deviceID === undefined || this.selectedSite === undefined) {
      console.error('Required data is missing');
      return;
    }
 
    const request: SiteDetailsUpdateRequest = {
      serialNo: this.deviceID,
      siteCode: this.selectedSite.site_code,
      description: this.selectedSite.description
    };
 
    this.commenservice.updateSiteDetails(request).subscribe(
      response => {
        this.updateloading = false;
         this.showSerialNumberSuccessMessage();
        setTimeout(() => {
          window.location.reload();
        }, 2000);
        console.log('Site details updated successfully', response);
      },
      error => {
        this.updateloading = false;
      }
    );
  }
 
 
  showAlreadyUpdatedMessage() {
    alert('Device is already updated.'); // Example of showing a message
  }
  showSerialNumberErrorMessage() {
    alert('Error updating site details'); // Example of showing an error message
  }
 
  getDescriptionBySiteCode(siteCode: string): string {
    const site = this.siteDetails.find(s => s.site_code === siteCode);
    return site ? site.description : '';
  }
 
 
  showUpdateSerialNumberSuccessMessage() {
    this.messageservice.add({ severity: 'success', summary: 'Success', detail: 'Serial number updated successfully' });
  }
  onToggleSidebar() {
    this.sidebarExpanded = !this.sidebarExpanded;
  }
  fetchDeviceIdAndVersionNo() {
    return this.http.get<any>('https://localhost:44356/api/AssetMapping/GetDeviceIdAndVersionNo');
  }
  fetchData() {
    const requestData = {};
    this.http.post<any>('https://localhost:44356/api/AssetMapping/GetAssetmapping_Detail', requestData)
      .subscribe(response => {
        if (response.status === 'Success') {
          this.devices = response.response.ref1;
          this.filteredDevices = response.response.ref1;
          console.log(this.devices, "this.devices")
        } else {
        }
      }, error => {
      });
  }
 
  fetchDropdownData() {
    const requestData = {};
    this.http.post<DropdownResponse>('https://localhost:44356/api/AssetMapping/GetDropdown_Detail', requestData)
      .subscribe(response => {
        if (response.status === 'Success') {
          this.businesses = response.response.ref1.map((item: Business) => ({ label: item.business, value: item.business }));
          console.log(" this.businesses", this.businesses)
          this.regions = response.response.ref2.map((item: Region) => ({ label: item.region, value: item.region }));
          console.log(" this.regions", this.regions)
          this.sites = response.response.ref3.map((item: Site) => ({ label: item.site, value: item.site }));
        } else {
          console.error('Error in response status', response.status);
        }
      }, error => {
        console.error('Error fetching dropdown data', error);
      });
  }
 
  updateAssetMapping(selectedDeviceId: number, selectedVersion: string): void {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = {
      device_id: selectedDeviceId,
      version_no: selectedVersion
    };
    console.log(body, "request body");
    this.http.post<any>('https://localhost:44356/api/AssetMapping/UpdateVersionNo', body, { headers })
      .subscribe(
        response => {
          // this.showSuccessMessage();
        },
        error => {
          console.error('Error updating version number', error);
        }
      );
  }
 
 
  filterDevices() {
    if (this.selectedBusiness) {
      this.filteredDevices = this.devices.filter(device => device.business === this.selectedBusiness.value);
    } else {
      this.filteredDevices = this.devices;
    }
  }
 
  filterDevicesByStoredRegion() {
    if (this.selectedRegion) {
      this.filteredDevices = this.devices.filter(device => device.region === this.selectedRegion.value);
      console.log("Filtered Devices:", this.filteredDevices);
    } else {
      this.filteredDevices = this.devices;
    }
  }
 
  filterRegionDevices() {
    if (this.selectedRegion) {
      this.filteredDevices = this.devices.filter(device => device.region === this.selectedRegion.value);
    } else {
      this.filteredDevices = this.devices;
    }
  }
  filtersitesDevices() {
    if (this.selectedsites) {
      this.filteredDevices = this.devices.filter(device => device.subregion === this.selectedsites.value);
    } else {
      this.filteredDevices = this.devices;
    }
  }
 
  onTypeFilter(event: any) {
    this.filteredDevices = this.devices.filter(device => {
      return (
        device.business.toLowerCase().includes(this.inputValue.toLowerCase()) ||
        device.region.toLowerCase().includes(this.inputValue.toLowerCase()) ||
        device.subregion.toLowerCase().includes(this.inputValue.toLowerCase()) ||
        device.deviceid.toString().includes(this.inputValue.toLowerCase()) ||
        device.antivirusversion.toLowerCase().includes(this.inputValue.toLowerCase()) ||
        device.lastsynced.toLowerCase().includes(this.inputValue.toLowerCase())
      );
    });
  }
 
  getSiteDetails(serialNo: string) {
    this.http.get<any>(`https://localhost:44356/api/AssetMapping/site-details?serialNo=${serialNo}`).subscribe(
      response => {
        console.log('Site details:', response);
        // Handle the response data here
      },
      error => {
        console.error('Error:', error);
        // Handle the error here
      }
    );
  }
 
 
  openDialog(dialogType: string, serialNo?: string) {
    this.displayDialog = false;
    this.displayupdate = true;
 
    if (dialogType === 'add') {
      this.displayDialog = true;
      this.fetchFilesAndFolders();
    } else if (dialogType === 'update') {
      if (!serialNo) {
        console.error('Serial number is required for update dialog.');
        return;
      }
      this.fetchFilesAndFolders();
      this.getSiteDetails(serialNo); // Pass serialNo as argument
      this.displayupdate = true;
    }
  }
 
 
 
  onInputChange() {
    this.inventoryfilter = this.inputValue;
  }
  fetchFilesAndFolders() {
    this.commenservice.listFiles().subscribe(
      response => {
        this.filesAndFolders = response.filesAndFolders;
        this.metadata = response.metadata;
        this.deviceID = response.deviceID;
        this.softwareVersion = response.softwareVersion;
        this.errorOccurred = false;
        this.serialNo = this.deviceID;
        console.log(this.serialNo,"serialNo");
      },
      error => {
        this.errorOccurred = true;
        console.error('Error fetching files and folders', error);
      }
    );
  }
 
  onclickView(device: any) {
    this.selectedDevice = device; // Store the selected device
    this.visible = true; // Open the popup
  }
  closeViewDialog() {
    this.visible = false;
  }
  closeDialog() {
    this.displayDialog = false;
    this.displayupdate = false;
  }
  showSuccessMessage() {
    this.messageservice.add({ severity: 'success', summary: 'Success', detail: 'Files have been successfully updated.' });
  }
  showSerialNumberSuccessMessage() {
    this.messageservice.add({ severity: 'success', summary: 'Success', detail: 'Serial Number successfully Generated' });
  }
  onClickDownload(device: any) {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'application/json';
    input.onchange = (event: any) => {
      const selectedFile = event.target.files[0];
      if (!selectedFile) {
        return;
      }
      const reader = new FileReader();
      reader.onload = async () => {
        const content = reader.result as string;
        let json;
        try {
          json = JSON.parse(content);
        } catch (e) {
          alert('Invalid JSON file');
          return;
        }
        const newData = {
          "Business": device.business,
          "Region": device.region,
          "Sub-region": device['subregion'],
          "Sites": device.sites,
          "Device ID": device['deviceid'],
          // "Software Version": device['Software Version'],
          "Antivirus Version": device['Aantivirusversion'],
          "Last Synced": device['lastsynced']
        };
        if (!json.devices) {
          json.devices = [];
        }
        json.devices.push(newData);
        const updatedContent = JSON.stringify(json, null, 2);
        const blob = new Blob([updatedContent], { type: 'application/json' });
 
        // Call the function to save the file to the selected directory
        await this.selectDirectoryAndSaveFile(blob, selectedFile.name);
      };
      reader.readAsText(selectedFile);
    };
    input.click();
 
  }
 
  async selectDirectoryAndSaveFile(blob: Blob, fileName: string) {
    try {
      if ('showDirectoryPicker' in window) {
        const handle = await (window as any).showDirectoryPicker();
        const fileHandle = await handle.getFileHandle(fileName, { create: true });
        const writable = await fileHandle.createWritable();
        await writable.write(blob);
        await writable.close();
        this.countvisible = true;
        const countdownInterval = setInterval(() => {
          this.countdown--;
          this.strokeDashoffset = (1 - this.countdown / 10) * 400; // Adjust stroke dash offset for progress animation
          if (this.countdown === 0) {
            clearInterval(countdownInterval);
            this.CountclosePopup();
          }
        }, 1000);
      }
      else {
        console.error('File System Access API is not supported in this browser.');
        const a = document.createElement('a');
        a.style.display = 'none';
        a.href = URL.createObjectURL(blob);
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        // window.URL.revokeObjectURL(a.href);
        document.body.removeChild(a);
      }
    } catch (error: any) {
      console.error('Error selecting directory and saving file:', error);
    }
  }
  CountclosePopup() {
    this.countvisible = false;
  }
  display: boolean = false;
  showDialog() {
    this.display = true;
  }
 
  closeDialogS() {
    this.display = false;
  }
}