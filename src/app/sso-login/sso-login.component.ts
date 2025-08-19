import { Component, OnInit } from '@angular/core';
import { HttpErrorResponse, HttpClient, HttpHeaders } from '@angular/common/http';
import { ActivatedRoute, Router, ParamMap } from '@angular/router';
import cors from 'cors';
 
 
const corsHandler = cors({ origin: true });
 
@Component({
  selector: 'app-sso-login',
  templateUrl: './sso-login.component.html',
  styleUrls: ['./sso-login.component.css'],
 
})
export class SsoLoginComponent implements OnInit {
  code: any;
  TOKENAPIURL: any;
  connectedSGID: any;
 
  constructor(private router: Router,
    private activatedRoute: ActivatedRoute, private http: HttpClient,private route: Router, private routes: ActivatedRoute) {}
 
    ngOnInit(): void {
      localStorage.setItem("isLoggedIn", 'false');
      localStorage.removeItem('role');
      localStorage.removeItem('region');
      localStorage.removeItem('business');
      localStorage.removeItem('country');
 
      this.routes.queryParams.subscribe(params => {
        const token = params['Token'];
        if (token) {
          localStorage.setItem('token', token);
          const decodedToken = this.decodeToken(token);
 
          // Directly use the ROLE field
          const roleObj = JSON.parse(decodedToken.ROLE);
          const role = roleObj.ota_app.role;
          localStorage.setItem('role', role);
          console.log("role", role);
 
          localStorage.setItem('username', decodedToken.NAME);
          console.log("decodedToken.NAME", decodedToken.NAME);
 
          localStorage.setItem('sgid', decodedToken.SGID);
          console.log("decodedToken.SGID", decodedToken.SGID);
 
          if (role !== 'Global Admin') {
            localStorage.setItem('region', decodedToken.REGION);
            console.log("decodedToken.REGION", decodedToken.REGION);
 
            localStorage.setItem('business', decodedToken.BUSINESS);
            console.log("decodedToken.BUSINESS", decodedToken.BUSINESS);
 
            localStorage.setItem('country', decodedToken.COUNTRY);
            console.log("decodedToken.COUNTRY", decodedToken.COUNTRY);
          }
 
          let destinationRoute: string;
          switch (role) {
            case 'superadmin':
            case 'Global Admin':
            case 'Read Only':
            case 'Area Admin':
            case 'Site Admin':
            case 'Region Admin':
            case 'Country Admin':
            case 'BU Admin':
              destinationRoute = '/main-dashboard';
              break;
            default:
              destinationRoute = '/login';
              break;
          }
          this.router.navigate([destinationRoute]);
        }
      });
    }
 
  private decodeToken(token: string): any {
    const parts = token.split('.');
    if (parts.length !== 3) {
        throw new Error('JWT token is not valid');
    }
    const decoded = atob(parts[1]);
    return JSON.parse(decoded);
}
 
  private async fetchData(apiUrl: any) {
    const data = await this.http.get(apiUrl).toPromise();
    console.log("Data: " + JSON.stringify(data));
  }
 
  handleTokenError(error: HttpErrorResponse) {
    if (error.status === 401) {
    }
  }
sso(){
  const SSOURL = "https://uat.websso.saint-gobain.com/cas/?ticket=&service=" + "https://localhost:44356/api/Login/HopeLoginSSO";
  window.location.href = SSOURL;
  localStorage.setItem("isLoggedIn" ,'true');
  const input: any = {
  };
}
home(){
  this.router.navigateByUrl('/home')
}
medical(){
  this.router.navigateByUrl('/medical')
  setTimeout(() => {
    window.location.reload();
  }, 1000);
}
}
