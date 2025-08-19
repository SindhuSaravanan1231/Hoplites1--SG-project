import { Component, OnInit,Input,EventEmitter,Output } from '@angular/core';
import { ActivatedRoute, Router, ParamMap } from '@angular/router';
import { Observable } from 'rxjs';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-side-bar',
  standalone: true,
  imports: [
    CommonModule
  ],
  templateUrl: './side-bar.component.html',
  styleUrl: './side-bar.scss'
})
export class SideBarComponent {
  sidebarExpanded = true;
  RoleToAccess: string = '';
  
  @Input() isExpanded: boolean = false;
  @Output() toggleSidebar: EventEmitter<boolean> = new EventEmitter<boolean>();

  // handleSidebarToggle = () => this.toggleSidebar.emit(!this.isExpanded);
  constructor( private router:Router) { }

  ngOnInit(): void {
    this.getRoleFromLocalStorage().subscribe((role: string) => {
      this.RoleToAccess = role;
    });
  }

  getRoleFromLocalStorage(): Observable<string> {
    return new Observable((observer) => {
      let role: string | null = localStorage.getItem('role'); // Assigning type string | null
      if (role === null) {
        role = ''; // Assigning an empty string if null
      }
      observer.next(role); // Emit the initial value
  
      setInterval(() => {
        const newRole = localStorage.getItem('role');
        if (newRole !== role) {
          role = newRole;
          observer.next(newRole || ''); // Emit the new value, handling null case
        }
      }, 1000); // Check for changes every second
    });
  }


  asset(){
    this.router.navigateByUrl('/asset-mapping')
  }
 sync(){
    this.router.navigateByUrl('/synchronization')
  }
  home(){
      this.router.navigateByUrl('/home')
  }
  dental(){
    this.router.navigateByUrl('/dental')
  }
  engineering(){
    this.router.navigateByUrl('/engineering')
  }
  medical(){
    this.router.navigateByUrl('/medical')
    setTimeout(() => {
      window.location.reload();
    }, 1000);
  }
  arts(){
    this.router.navigateByUrl('/arts')
  }
  demo(){
    this.router.navigateByUrl('/demo')
  }

  Users(){
    if (this.RoleToAccess !== 'Read Only') {
      this.router.navigateByUrl('/user-management')
    }
}
report(){
  this.router.navigateByUrl('/scan-report')
}
  handleSidebarToggle() {
    this.toggleSidebar.emit(!this.isExpanded);
  }

}
