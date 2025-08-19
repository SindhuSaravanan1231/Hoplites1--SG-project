import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { Observable } from 'rxjs';
 
@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {
 
  constructor(private router: Router) { }
 
  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
   
    const token = localStorage.getItem('token');
    if (token) {
      const isSuperAdmin = this.isSuperAdmin();
      if (isSuperAdmin) {
        return true;
      } else {
        this.router.navigate(['/login']); // Redirect to unauthorized page if not superadmin
        return false;
      }
    }
    this.router.navigate(['/login'], { queryParams: { returnUrl: state.url } });
    return false;
  }
 
  private isSuperAdmin(): boolean {
    const roleString = localStorage.getItem('role');
    if (roleString) {
      // const roleObj = JSON.parse(roleString);
      // const role = roleObj && roleObj.ota_app ? roleObj.ota_app.role : null;
      console.log(roleString,"role");
      if (roleString === 'Global Admin') {
        return true;
      } else if (roleString === 'Read Only') {
        return true; // Return true or false based on your logic for this role
      } else if (roleString === 'Area Admin') {
        return true; // Return true or false based on your logic for this role
      }else if (roleString === 'Site Admin') {
        return true; // Return true or false based on your logic for this role
      } else if (roleString === 'Region Admin') {
        return true; // Return true or false based on your logic for this role
      }else if (roleString === 'Country Admin') {
        return true; // Return true or false based on your logic for this role
      }
      else if (roleString === 'BU Admin') {
        return true; // Return true or false based on your logic for this role
      }else {
        // Handle other roles or return false if not found
        return false;
      }
    } else {
      return false; // Role not found in localStorage
    }
  }
 
}