import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { LoginComponent } from './components/login/login.component';
import { HeaderComponent } from './components/header/header.component';
import { AdminDashboardComponent } from './components/admin-dashboard/admin-dashboard.component';
import { StudentDashboardComponent } from './components/student-dashboard/student-dashboard.component';
import { ToastContainerComponent } from './components/ui/toast-container/toast-container.component';
import { ToastService } from './services/toast.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    LoginComponent,
    HeaderComponent,
    AdminDashboardComponent,
    StudentDashboardComponent,
    ToastContainerComponent,
  ],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css'],
})
export class AppComponent implements OnInit {
  session: any = null;
  showContent = false;

  constructor(
    private router: Router,
    private toastService: ToastService
  ) {}

  ngOnInit() {
    this.readSession();
  }

  private readSession() {
    try {
      const sessionStr = localStorage.getItem('spo_session');
      this.session = sessionStr ? JSON.parse(sessionStr) : null;
      this.showContent = true;
    } catch {
      this.session = null;
      this.showContent = true;
    }
  }

  handleLogin(data: any) {
    localStorage.setItem('spo_session', JSON.stringify(data));
    this.session = data;
  }

  handleLogout() {
    localStorage.removeItem('spo_session');
    this.session = null;
  }
}
