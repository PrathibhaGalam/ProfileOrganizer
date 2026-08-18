import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { ToastService } from '../../services/toast.service';
import { AvatarComponent } from '../ui/avatar/avatar.component';
import { AddStudentModalComponent } from '../add-student-modal/add-student-modal.component';
import { StudentCardComponent } from '../student-card/student-card.component';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, AvatarComponent, AddStudentModalComponent, StudentCardComponent],
  templateUrl: './admin-dashboard.component.html',
  styleUrls: ['./admin-dashboard.component.css'],
})
export class AdminDashboardComponent implements OnInit {
  @Input() session: any;

  students: any[] = [];
  selected: any = null;
  selectedRn: string | null = null;
  loadingList = true;
  loadingDetail = false;
  search = '';
  addOpen = false;
  deletingRn: string | null = null;

  constructor(private api: ApiService, private toastService: ToastService) {}

  ngOnInit() {
    this.loadList();
  }

  async loadList() {
    this.loadingList = true;
    try {
      const data = await this.api.getAllStudents(this.session.token).toPromise();
      this.students = data ?? [];
    } catch (err: any) {
      this.toastService.showToast(err.message || 'Failed to load students.', 'error');
    } finally {
      this.loadingList = false;
    }
  }

  async loadDetail(rn: string) {
    this.loadingDetail = true;
    this.selectedRn = rn;
    try {
      const data = await this.api.getStudent(this.session.token, rn).toPromise();
      this.selected = data;
    } catch (err: any) {
      this.toastService.showToast(err.message || 'Failed to load student details.', 'error');
    } finally {
      this.loadingDetail = false;
    }
  }

  async handleDelete(rn: string, name: string, e: Event) {
    e.stopPropagation();
    if (!confirm(`Delete student "${name}" (${rn})? This cannot be undone.`)) return;
    this.deletingRn = rn;
    try {
      await this.api.deleteStudent(this.session.token, rn).toPromise();
      this.toastService.showToast(`Student ${name} deleted.`, 'success');
      if (this.selectedRn === rn) {
        this.selected = null;
        this.selectedRn = null;
      }
      await this.loadList();
    } catch (err: any) {
      this.toastService.showToast(err.message || 'Delete failed.', 'error');
    } finally {
      this.deletingRn = null;
    }
  }

  get filtered() {
    return this.students.filter(
      (s) =>
        s.name.toLowerCase().includes(this.search.toLowerCase()) ||
        s.rollNumber.toLowerCase().includes(this.search.toLowerCase()) ||
        s.email.toLowerCase().includes(this.search.toLowerCase())
    );
  }

  onStudentAdded() {
    this.addOpen = false;
    this.loadList();
  }

  onStudentRefresh() {
    if (this.selectedRn) {
      this.loadDetail(this.selectedRn);
    }
  }
}
