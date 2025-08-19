import { Component, ElementRef, Input, OnInit, ViewChild } from '@angular/core';
import { HeaderComponent } from '../layout/header/header.component';
import { SideBarComponent } from '../layout/side-bar/side-bar.component';
import { FooterComponent } from '../layout/footer/footer.component';
import { FormBuilder, FormGroup } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { CommonService } from '../service/common.service';
import { Table, TableModule } from 'primeng/table';
import { DropdownModule } from 'primeng/dropdown';
import { FormsModule } from '@angular/forms';
import { DialogModule } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { CommonModule } from '@angular/common';
import { ProgressSpinnerModule } from 'primeng/progressspinner'; 
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
interface FileData {
  filename: string;
  fileContent: string;
  webkitRelativePath: string;
}
@Component({
  selector: 'app-synchronization',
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
    ProgressSpinnerModule,
    ToastModule
  ],
  providers: [MessageService],
  templateUrl: './synchronization.component.html',
  styleUrl: './synchronization.component.css'
})
export class SynchronizationComponent implements OnInit {
  Topform: FormGroup;
  sidebarExpanded: boolean = false;
  // usbDrivePath: string = '/mnt/usb'; 
  scanResultsFilePath: string | undefined;
  @ViewChild('fileInput') fileInput: any;
  @ViewChild('fileNameElement') fileNameElement!: ElementRef;
  @ViewChild('d1', { static: true }) dataTable: Table | undefined;
  @Input() filtervalue: string | undefined;
  fileName: string = '';
  data: any[] = []; 
  folders: any[] = [];
  folderList: string[] = [];
  folderFileObjectsMap: { [folder: string]: File[] } = {};
  filenames: string[] = [];
  scanResultsFiles: File[] = [];
  cols: any[] = [
    { field: 'lastsync', header: 'Last Synced' },
    { field: 'device_id', header: 'Device ID' },
    { field: 'hostname', header: 'Host Name' },
    { field: 'antivirusversion', header: 'Antivirus Version' }
  ];
  globalFilterFields: string[] = this.cols.map(col => col.field);
  selectedFolderInfo: File[] = [];
  imageUrl: string | undefined;
  folderDataList:any=[];
  inputValue: string = '';
  filteredData: any[] = [];
  loading: boolean = false;
  constructor(
    private formBuilder: FormBuilder,
    private http: HttpClient,
    private commonService:CommonService,
    private MessageService:MessageService
  ) {
    this.Topform = this.formBuilder.group({
      SiteCode: [''],

    });

  }
  ngOnInit(): void {
    this.fetchData();
    
    this.globalFilterFields = this.cols.map(col => col.field);
  }
  filterData(event: any) {
    const filterValue = event.target.value.toLowerCase();
    this.filteredData = this.data.filter(item => {
      return this.globalFilterFields.some(field => {
        return item[field].toString().toLowerCase().includes(filterValue);
      });
    });
  }
  fetchData() {
    const body = {}; // Add your request body if needed
    this.http.post<any>('https://localhost:44356/api/Synchronization/GetSynctable_Detail', body)
      .subscribe(response => {
        if (response.status === 'Success') {
          this.data = response.response.ref1;
          this.filteredData = [...this.data]; 
        }
      });
  }
async uploadFiles() {
  const dataToSend: { [key: string]: FileData[] } = {};
  const fileReadPromises: Promise<void>[] = [];
  for (const folder in this.folderFileObjectsMap) {
      if (this.folderFileObjectsMap.hasOwnProperty(folder)) {
          const files = this.folderFileObjectsMap[folder];
          const fileData: FileData[] = [];
          files.forEach((file) => {
              const reader = new FileReader();
              const promise = new Promise<void>((resolve, reject) => {
                  reader.onload = () => {
                      const fileContent = reader.result as string;
                      fileData.push({
                          filename: file.name,
                          fileContent: fileContent,
                          webkitRelativePath: file.webkitRelativePath
                      });
                      resolve(); 
                  };
                  reader.onerror = reject; 
              });
              reader.readAsDataURL(file);
              fileReadPromises.push(promise);
          });
          await Promise.all(fileReadPromises);
          dataToSend[folder] = fileData;
      }
  }
  const scanResultsFileData: FileData[] = [];
  this.scanResultsFiles.forEach((file, index) => {
      const reader = new FileReader();
      const promise = new Promise<void>((resolve, reject) => {
          reader.onload = () => {
              const fileContent = reader.result as string;
              scanResultsFileData.push({
                  filename: this.filenames[index],
                  fileContent: fileContent,
                  webkitRelativePath: file.webkitRelativePath
              });
              resolve();
          };
          reader.onerror = reject; 
      });
      reader.readAsDataURL(file);
      fileReadPromises.push(promise); 
  });
  await Promise.all(fileReadPromises);
  dataToSend['ScanResults'] = scanResultsFileData;
  this.sendData(dataToSend);
}
sendData(data: { [key: string]: FileData[] }) {
  this.loading = true;
 
  fetch('https://localhost:44356/api/Synchronization/GetUploadDetail', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(data)
  })
    .then(response => {
      if (response.ok) {
        return this.onProcessUsb(); // Return the promise from onProcessUsb
      }
      throw new Error('Network response was not ok.');
    })
    .then(() => {
       this.showSuccessMessage();
    })
    .catch(error => {
      console.error('Error:', error);
    })
    .finally(() => {
      this.loading = false; // Ensure this is always set to false, regardless of success or failure
       this.showSuccessMessage();
      setTimeout(() => {
        window.location.reload();
      }, 3000);

    });
}
 
onProcessUsb(): Promise<void> {
  return new Promise((resolve, reject) => {
    this.commonService.processUsb().subscribe(
      response => {
        console.log('USB processed successfully:', response);
        resolve(); // Resolve the promise when the request is successful
      },
      error => {
        console.error('Error processing USB:', error);
        reject(error); // Reject the promise when there's an error
      }
    );
  });
}
  showSuccessMessage() {
    this.MessageService.add({ severity: 'success', summary: 'Success', detail: 'Files have been successfully inserted.' });

}

onTypeFilter(event: any) {
  const val = event.target.value;
  if (this.dataTable) {
    this.dataTable.filterGlobal(val, 'contains');
  }
}

  onToggleSidebar() {
    this.sidebarExpanded = !this.sidebarExpanded;
  }
  openLocalFolder() {
    this.fileInput.nativeElement.click();
  }
  handleFileInput(event: any) {
    const selectedFiles = event.target.files;
    function filterFilesByPath(files: File[], directoryPath: string): File[] {
      return files.filter(file => file.webkitRelativePath?.includes(directoryPath));
    }
    if (selectedFiles) {
      const filesArray: File[] = Array.from(selectedFiles);
      const scanResultsFilePaths = ['metadata.json']; // Define the file names
      const scanResultsFiles: File[] = [];
      this.scanResultsFiles = scanResultsFiles
      console.log(this.scanResultsFiles)
      console.log(scanResultsFiles);
      for (const filePath of scanResultsFilePaths) {
        const filteredFiles = filterFilesByPath(filesArray, filePath);
        scanResultsFiles.push(...filteredFiles);
      }
      if (scanResultsFiles.length > 0) {
        const fileNameListElement = document.getElementById('fileNameList');
        console.log(fileNameListElement, 'test')
        if (fileNameListElement) {
          for (const scanResultsFile of scanResultsFiles) {
            this.readFileContents(scanResultsFile).then((fileContent: string) => {
              const container = document.createElement('div');
              container.classList.add('file-container');

              container.innerHTML = `                        
                            <img src="/files.PNG" alt="File" class="file-image" height="30">
                            <span style="font-weight: bold;">${scanResultsFile.name}</span>
                     
                        `;
              fileNameListElement.appendChild(container);
            }).catch((error: any) => {
              console.error('Error reading file:', error);
            });
          }
        }
      }
    }
  }
  selectedFolder: string = '';
  onFolderSelect(event: any) {
this.handleFileInput(event);
    const fileList: FileList = event.target.files;
    console.log(fileList,"fileList")
    if (fileList.length > 0) {
      this.selectedFolder = fileList[0].webkitRelativePath.split('/')[1];
      this.extractFolders(fileList);
    }
  }
  
extractFolders(fileList: FileList) {
  this.folderList = [];
  this.folderFileObjectsMap = {};

  Array.from(fileList).forEach(file => {
    const path = file.webkitRelativePath;
    const folders = path.split('/');
    const syslogIndex = folders.indexOf('syslogs');
    if (syslogIndex !== -1 && syslogIndex < folders.length - 1) {
      const folder = folders[syslogIndex + 1]; 
      if (!this.folderFileObjectsMap[folder]) {
        this.folderFileObjectsMap[folder] = [];
      }
      this.folderFileObjectsMap[folder].push(file);
      if (!this.folderList.includes(folder)) {
        this.folderList.push(folder);
      }
    }
  });
  console.log("folderFileObjectsMap", this.folderFileObjectsMap);
}

deleteFolder(index: number): void {
  const folderName = this.folderList[index];
  delete this.folderFileObjectsMap[folderName];
  this.folderList.splice(index, 1);
}
readFilesForFolder(fileList: FileList, folder: string): Promise<string>[] {
  const filesForFolder = Array.from(fileList).filter(file => {
    const path = file.webkitRelativePath;
    const folderPart = `${path.split('/')[1]}/${path.split('/')[2]}`;
    return folderPart === `syslogs/${folder}`;
  });
  const promises: Promise<string>[] = filesForFolder.map(file => this.readFileContents(file));
  return promises;
}
readFileContents(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (event: any) => {
          const fileContent = event.target.result;
          resolve(fileContent);
      };
      reader.onerror = (error) => {
          reject(error);
      };
      reader.readAsText(file);
  });
}


clearFileName(): void {
      setTimeout(() => {
        window.location.reload();
      }, 1000);
    }
}
