import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Input } from '@angular/core';
import { ApiService } from '../../services/api.service';
import { ToastService } from '../../services/toast.service';
import { StudentCardComponent } from '../student-card/student-card.component';

@Component({
  selector: 'app-student-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, StudentCardComponent],
  templateUrl: './student-dashboard.component.html',
  styleUrls: ['./student-dashboard.component.css'],
})
export class StudentDashboardComponent implements OnInit {
  @Input() session: any;

  student: any = null;
  loading = true;
  error = '';

  constructor(private api: ApiService, private toastService: ToastService) {}

  ngOnInit() {
    this.load();
  }

  private async load() {
    this.loading = true;
    this.error = '';
    try {
      const data = await this.api.getStudent(this.session.token, this.session.username).toPromise();
      this.student = data;
    } catch (err: any) {
      this.error = err.message || 'Failed to load your profile.';
    } finally {
      this.loading = false;
    }
  }

  onRefresh() {
    this.load();
  }
}
