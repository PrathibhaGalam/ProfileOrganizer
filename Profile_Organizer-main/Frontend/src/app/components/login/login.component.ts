import { Component, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule, NgFor, NgIf } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css'],
})
export class LoginComponent implements OnInit {
  @Output() login = new EventEmitter<any>();

  role = 'student';
  isSignup = false;
  username = '';
  password = '';
  confirmPassword = '';
  name = '';
  email = '';
  mobile = '';
  pfpFile: File | null = null;
  error = '';
  successMsg = '';
  submitting = false;
  showPassword = false;

  constructor(private api: ApiService, private toastService: ToastService) {}

  ngOnInit() {}

  switchRole(newRole: string) {
    this.role = newRole;
    this.error = '';
    this.successMsg = '';
  }

  toggleSignup(signupState: boolean) {
    this.isSignup = signupState;
    this.error = '';
    this.successMsg = '';
  }

  onFileChange(event: any) {
    const file = event.target.files?.[0];
    if (file) {
      this.pfpFile = file;
    }
  }

  async handleSubmit(e: Event) {
    e.preventDefault();
    this.error = '';
    this.successMsg = '';

    if (this.isSignup) {
      if (this.role === 'admin') {
        if (!this.username.trim() || !this.password.trim()) {
          this.error = 'Username and password are required.';
          return;
        }
        if (this.password !== this.confirmPassword) {
          this.error = 'Passwords do not match.';
          return;
        }
        this.submitting = true;
        try {
          await this.api.registerAdmin(this.username.trim(), this.password).toPromise();
          this.successMsg = 'Admin account created! You can now sign in.';
          this.isSignup = false;
        } catch (err: any) {
          this.error = err.message || 'Admin registration failed. An admin may already exist.';
        } finally {
          this.submitting = false;
        }
        return;
      } else {
        if (!this.username.trim() || !this.name.trim() || !this.email.trim() || !this.mobile.trim() || !this.password.trim()) {
          this.error = 'All student fields are required.';
          return;
        }
        if (this.password !== this.confirmPassword) {
          this.error = 'Passwords do not match.';
          return;
        }
        this.submitting = true;
        try {
          const fd = new FormData();
          fd.append('rollNumber', this.username.trim());
          fd.append('name', this.name.trim());
          fd.append('email', this.email.trim());
          fd.append('mobile', this.mobile.trim());
          fd.append('password', this.password.trim());
          if (this.pfpFile) fd.append('pfp', this.pfpFile);

          const data = await this.api.registerStudent(fd).toPromise();
          this.login.emit(data);
        } catch (err: any) {
          this.error = err.message || 'Student registration failed.';
        } finally {
          this.submitting = false;
        }
        return;
      }
    }

    this.submitting = true;
    try {
      const data = this.role === 'admin'
        ? await this.api.loginAdmin(this.username, this.password).toPromise()
        : await this.api.loginStudent(this.username, this.password).toPromise();
      this.login.emit(data);
    } catch (err: any) {
      this.error = err.message || 'Unable to sign in. Please check your credentials.';
    } finally {
      this.submitting = false;
    }
  }

  getFormWidth(): string {
    return this.isSignup && this.role === 'student' ? 'min(100%, 540px)' : 'min(100%, 430px)';
  }
}
