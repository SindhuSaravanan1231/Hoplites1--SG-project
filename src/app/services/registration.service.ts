import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class RegistrationService {
 
  excelService: any;
  private apiUrl = 'assets/db.json';
  
  constructor(private _http: HttpClient) { }

//   addRegistration ( data: any): Observable<any>{
//     return this._http.post('http://localhost:3000/registration',data);
//  }
//   getRegistrationList (): Observable<any>{
//     return this._http.get('http://localhost:3000/registration');
//   }
getRegistrationList(): Observable<any> {
  return this._http.get('http://localhost:3000/registration');
}

addRegistration(data: any): Observable<any> {
  return this._http.post('http://localhost:3000/registration', data);
}

updateRegistration(id: any, updatedData: any) {
  return this._http.put(`http://localhost:3000/registration/${id}`, updatedData);
}

// updateRegistration(sgid:number, data: any): Observable<any> {
//   return this._http.put(`http://localhost:3000/registration/${sgid}`, data);
// }

  
}



