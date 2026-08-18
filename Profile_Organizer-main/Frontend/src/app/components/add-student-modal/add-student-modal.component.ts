import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { ToastService } from '../../services/toast.service';
import { ModalComponent } from '../ui/modal/modal.component';

@Component({
  selector: 'app-add-student-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, ModalComponent],
  templateUrl: './add-student-modal.component.html',
  styleUrls: ['./add-student-modal.component.css'],
})
export class AddStudentModalComponent implements OnInit {
  @Input() isOpen = false;
  @Input() token: string = '';
  @Output() close = new EventEmitter<void>();
  @Output() added = new EventEmitter<void>();

  form = { rollNumber: '', name: '', email: '', mobile: '', password: '' };
  pfpFile: File | null = null;
  saving = false;
  error = '';

  constructor(private api: ApiService, private toastService: ToastService) {}

  ngOnInit() {}

  handleChange(key: string, value: string) {
    this.form = { ...this.form, [key]: value };
  }

  onFileChange(event: any) {
    const file = event.target.files?.[0];
    if (file) {
      this.pfpFile = file;
    }
  }

  reset() {
    this.form = { rollNumber: '', name: '', email: '', mobile: '', password: '' };
    this.pfpFile = null;
    this.error = '';
  }

  async handleSave(e: Event) {
    e.preventDefault();
    const { rollNumber, name, email, mobile, password } = this.form;

    if (!rollNumber.trim() || !name.trim() || !email.trim() || !mobile.trim() || !password.trim()) {
      this.error = 'All fields are required.';
      return;
    }

    this.saving = true;
    this.error = '';

    try {
      const fd = new FormData();
      fd.append('rollNumber', rollNumber.trim());
      fd.append('name', name.trim());
      fd.append('email', email.trim());
      fd.append('mobile', mobile.trim());
      fd.append('password', password.trim());
      if (this.pfpFile) fd.append('pfp', this.pfpFile);

      await this.api.addStudent(this.token, fd).toPromise();
      this.toastService.showToast(`Student ${name} added successfully!`, 'success');
      this.reset();
      this.added.emit();
      this.close.emit();
    } catch (err: any) {
      this.error = err.message || 'Failed to add student.';
    } finally {
      this.saving = false;
    }
  }

  onClose() {
    this.reset();
    this.close.emit();
  }
}
