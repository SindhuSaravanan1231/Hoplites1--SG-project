import { Component, OnInit,Output,EventEmitter } from '@angular/core';
import { NavigationExtras, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
// import { CommonService } from 'src/app/service/common.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [
    CommonModule
  ],
  templateUrl: './header.component.html',
  styleUrl: './header.component.css'
})
export class HeaderComponent {
  pageTitle = '';
  userName: any;
  total: any;
  val: any;
  sgid: string | null = null;
  role:string | null = null;
  getuser: any;
  email: string = "";
  existingtickets: any;
  count_new: number = 0;
  count_ongoing: number = 0;
  tickpage: boolean = false;
  count_overdue: number = 0;
  hasLegendShown: boolean = true;
  changeTitle: string = "All Tickets";
  ticketStatus: string = "";

  bell: number = 0;
  ticketcodes: any;
  searchText: any;
  searchValue: any;
  isAccountInfoVisible: boolean = true; // Adjust visibility as needed
  @Output() sidebarToggled = new EventEmitter<boolean>();
  isSidebarOpen = false;
  @Output() toggleSidebar: EventEmitter<void> = new EventEmitter<void>();
  constructor(
    // private common: CommonService,
    private router: Router,) {
    // this.Getusers();
  }
  isLogOutVisible: boolean = false;

  
  toggleLogOut() {
    this.isLogOutVisible = !this.isLogOutVisible;
  }

  ngOnInit(): void {
    this.getUsernameFromLocalStorage();
   this.getSgidFromLocalStorage();
  }
  transform(fullName: string): any {
    return fullName
      .split(" ")
      .map(n => n[0])
      .join("");
  }
  redirectToNew(ticket: any) {
    this.router.navigateByUrl('ticket');
  }
  hideAccountInfo() {
    this.isAccountInfoVisible = false;
  }
  getUsernameFromLocalStorage(): string {
    const username = localStorage.getItem('username');
    const role = localStorage.getItem('role');
    return username ? username : 'Location'; // Provide a default value if username is null
  }
  getSgidFromLocalStorage() {
    this.sgid = localStorage.getItem('sgid');
    console.log(this.sgid,"this.sgid")
     this.role = localStorage.getItem('role');
  }
  showAccountInfo() {
    this.isAccountInfoVisible = true;
  }

  handleSidebarToggle() {
    this.toggleSidebar.emit();
  }
  Logout()
  {
    localStorage.setItem("isLoggedIn" ,'false');
    localStorage.removeItem('role');
    localStorage.removeItem('username');
    localStorage.removeItem('region');
    localStorage.removeItem('business');
    localStorage.removeItem('country');
    this.router.navigate(['/login']);
  }
  logout(){
    this.router.navigateByUrl('')
  }
}
