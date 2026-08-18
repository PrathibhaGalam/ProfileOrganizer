import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { ToastService } from '../../services/toast.service';
import { ModalComponent } from '../ui/modal/modal.component';

@Component({
  selector: 'app-edit-profile-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, ModalComponent],
  templateUrl: './edit-profile-modal.component.html',
  styleUrls: ['./edit-profile-modal.component.css'],
})
export class EditProfileModalComponent implements OnInit {
  @Input() isOpen = false;
  @Input() student: any;
  @Input() token: string = '';
  @Output() close = new EventEmitter<void>();
  @Output() saved = new EventEmitter<void>();

  form = { name: '', email: '', mobile: '', password: '' };
  pfpFile: File | null = null;
  saving = false;
  error = '';

  constructor(private api: ApiService, private toastService: ToastService) {}

  ngOnInit() {
    this.form = {
      name: this.student?.name ?? '',
      email: this.student?.email ?? '',
      mobile: this.student?.mobile ?? '',
      password: '',
    };
  }

  handleChange(key: string, value: string) {
    this.form = { ...this.form, [key]: value };
  }

  onFileChange(event: any) {
    const file = event.target.files?.[0];
    if (file) {
      this.pfpFile = file;
    }
  }

  async handleSave(e: Event) {
    e.preventDefault();

    if (!this.form.name.trim() || !this.form.email.trim() || !this.form.mobile.trim()) {
      this.error = 'Name, Email, and Mobile are required.';
      return;
    }

    this.saving = true;
    this.error = '';

    try {
      const fd = new FormData();
      fd.append('name', this.form.name.trim());
      fd.append('email', this.form.email.trim());
      fd.append('mobile', this.form.mobile.trim());
      if (this.form.password) fd.append('password', this.form.password);
      if (this.pfpFile) fd.append('pfp', this.pfpFile);

      await this.api.updateStudent(this.token, this.student.rollNumber, fd).toPromise();
      this.toastService.showToast('Profile updated successfully!', 'success');
      this.saved.emit();
      this.close.emit();
    } catch (err: any) {
      this.error = err.message || 'Failed to update profile.';
    } finally {
      this.saving = false;
    }
  }

  onClose() {
    this.close.emit();
  }
}
