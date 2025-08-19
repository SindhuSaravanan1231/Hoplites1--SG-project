import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { HttpClient, HttpErrorResponse, HttpHeaders, HttpParams, HttpResponse } from '@angular/common/http';

export interface SiteDetailsUpdateRequest {
  serialNo: string;
  siteCode: string;
  description: string;
}
 
 
 
@Injectable({
  providedIn: 'root'
})
 
export class CommonService {
  private valueSource = new BehaviorSubject<string>('');
  sharingValue = this.valueSource.asObservable();
  private valueSource1 = new BehaviorSubject<string>('');
  sharingValue1 = this.valueSource1.asObservable();
  commonErrorIcon(commonErrorIcon: any, commonErrorTitle: any, commonErrorMessage: any) {
    throw new Error('Method not implemented.');
  }
 
  public shareValues(val: any) {
    this.valueSource.next(val);
  }
 
  public shareValues1(val: any) {
    this.valueSource1.next(val);
  }
 
  constructor( private http: HttpClient) { }
    private apiUrl = 'https://localhost:44356/api/AssetMapping/UpdateVersionNo';
    private SiteMasterUrl = 'https://localhost:44356/api/AssetMapping/GetSiteCodeMaster';
    private SerialNumber = 'https://localhost:44356/api/AssetMapping/UpdateSerialNumber';
    private UserRole = 'https://localhost:44356/api/UserManagement/Getuserinsert_Detail';
    private DeviceInformation = 'https://localhost:44356/api/AssetMapping';
    private GetSideCode = 'https://localhost:44356/api/AssetMapping/sitemaster-details';
    private GetBusniess = 'https://localhost:44356/api/AssetMapping/business-details';
    private UpdateAssetMapping = 'https://localhost:44356/api/AssetMapping/update-site-details';
    private UpdateTheDevice = 'https://localhost:44356/api/AssetMapping/process-usb';
    private compareSoftware = 'https://localhost:44356/api/AssetMapping'; 
    private userregion = 'https://localhost:44356/api/UserManagement/GetuserregionDetail';
    private metadata = 'https://localhost:44356/api/AssetMapping/sendMetadata';
    private AddFile = 'https://localhost:44356/api/File';
    

  updateVersionNo(deviceId: number, versionNo: string): Observable<any> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = { deviceId, versionNo };
    return this.http.post<any>(`${this.apiUrl}`, body, { headers });
  }

  insertUserDetails(data: { sgids: string, username: string, regio: string, busines: string,countrys:string,site:string, role: string }): Observable<any> {
    return this.http.post<any>(this.UserRole, data);
  }
  downloadMetadata(siteId: string): Observable<HttpResponse<Blob>> {
    let params = new HttpParams().set('siteId', siteId);
    return this.http.post(this.AddFile, null, {
      params: params,
      responseType: 'blob',
      observe: 'response' // Observe the full HTTP response
    });
  }
  
  
  downloadFiles(siteId: string): Observable<Blob> {
    return this.http.get(`${this.AddFile}/download?siteId=${siteId}`, { responseType: 'blob' });
  }
 
  getSiteCodeMaster(): Observable<any> {
    return this.http.get<any>(this.SiteMasterUrl);
  }
 
  updateSerialNumber(requestBody: any): Observable<any> {
    return this.http.post<any>(this.SerialNumber, requestBody);
  }
  
  updateSiteDetails(request: SiteDetailsUpdateRequest): Observable<any> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    return this.http.post<any>(this.UpdateAssetMapping, request, { headers });
  }
 
  getBusinessDetails(): Observable<any[]> {
    return this.http.get<any[]>(this.GetBusniess);
  }
  listFiles(): Observable<any> {
    return this.http.get<any>(`${this.DeviceInformation}/list-files`);
  }
 
  getSiteDetails(): Observable<any[]> {
    return this.http.get<any[]>(this.GetSideCode);
  }
  processUsb(): Observable<any> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    return this.http.post(this.UpdateTheDevice, {}, { headers });
  }

  sendMetadataJson(jsonData: string): Observable<any> {
    return this.http.post<any>(this.metadata, JSON.parse(jsonData), {
      headers: new HttpHeaders({
        'Content-Type': 'application/json'
      })
    });
  }
  
  
 

  compareSoftwareVersion(): Observable<any> {
    const url = `${this.compareSoftware}/compare-software-version`;
    return this.http.get<any>(url);
  }

  getUserRegionDetail(region: string): Observable<any> {
    const body = { region: region };
    const headers = new HttpHeaders({
      'Content-Type': 'application/json'
    });

    return this.http.post<any>(this.userregion, body, { headers: headers })
    .pipe(
      map(response => {
        if (response.status === 'Success') {
          return response.response.ref1.map((item: any) => ({
            label: item.description,
            value: item.region_id.toString() 
          }));
        }
        return [];
      })
    );
}
 
}