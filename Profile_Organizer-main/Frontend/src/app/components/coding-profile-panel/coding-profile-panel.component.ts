import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { ToastService } from '../../services/toast.service';
import { ModalComponent } from '../ui/modal/modal.component';

const PLATFORMS = [
  { key: 'codeForces', label: 'Codeforces', icon: '⚡', color: '#f59e0b', urlBase: 'https://codeforces.com/profile/' },
  { key: 'leetCode', label: 'LeetCode', icon: '🔥', color: '#f97316', urlBase: 'https://leetcode.com/' },
  { key: 'cses', label: 'CSES', icon: '📚', color: '#6366f1', urlBase: 'https://cses.fi/user/' },
  { key: 'gfg', label: 'GeeksForGeeks', icon: '🌿', color: '#10b981', urlBase: 'https://www.geeksforgeeks.org/user/' },
];

@Component({
  selector: 'app-edit-coding-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, ModalComponent],
  template: `
    <app-modal [isOpen]="isOpen" [title]="isNew ? '➕ Add Coding Profiles' : '✏️ Edit Coding Profiles'" (close)="onClose()">
      <div *ngFor="let p of platforms" class="form-group">
        <label class="form-label" [for]="'cp-' + p.key">
          {{ p.icon }} {{ p.label }} — username
        </label>
        <input
          [id]="'cp-' + p.key"
          class="form-input"
          [(ngModel)]="form[p.key]"
          [placeholder]="'Your ' + p.label + ' username'"
        />
      </div>

      <div modal-footer style="display: flex; gap: 12px; margin-top: 16px">
        <button class="btn btn-secondary" (click)="onClose()" type="button">
          Cancel
        </button>
        <button class="btn btn-primary" (click)="handleSave($event)" [disabled]="saving">
          <span *ngIf="saving" class="spinner" style="width: 16px; height: 16px; border-width: 2px; margin-right: 8px"></span>
          {{ saving ? 'Saving…' : 'Save' }}
        </button>
      </div>
    </app-modal>
  `,
})
export class EditCodingModalComponent implements OnInit {
  @Input() isOpen = false;
  @Input() profile: any;
  @Input() rollNumber: string = '';
  @Input() token: string = '';
  @Output() close = new EventEmitter<void>();
  @Output() saved = new EventEmitter<void>();

  platforms = PLATFORMS;
  form: any = {};
  saving = false;

  constructor(private api: ApiService, private toastService: ToastService) {}

  ngOnInit() {
    this.initializeForm();
  }

  initializeForm() {
    if (this.profile) {
      this.form = {
        codeForces: this.profile.codeForces,
        leetCode: this.profile.leetCode,
        cses: this.profile.cses,
        gfg: this.profile.gfg,
      };
    } else {
      this.form = { codeForces: '', leetCode: '', cses: '', gfg: '' };
    }
  }

  get isNew(): boolean {
    return !this.profile;
  }

  async handleSave(e: Event) {
    e.preventDefault();
    this.saving = true;

    try {
      const payload = { rollNumber: this.rollNumber, ...this.form };
      if (this.isNew) {
        await this.api.addCodingProfile(this.token, payload).toPromise();
      } else {
        await this.api.updateCodingProfile(this.token, this.rollNumber, payload).toPromise();
      }
      this.toastService.showToast('Coding profiles saved!', 'success');
      this.saved.emit();
      this.onClose();
    } catch (err: any) {
      this.toastService.showToast(err.message || 'Failed to save.', 'error');
    } finally {
      this.saving = false;
    }
  }

  onClose() {
    this.close.emit();
  }
}

@Component({
  selector: 'app-coding-profile-panel',
  standalone: true,
  imports: [CommonModule, EditCodingModalComponent],
  templateUrl: './coding-profile-panel.component.html',
  styleUrls: ['./coding-profile-panel.component.css'],
})
export class CodingProfilePanelComponent implements OnInit {
  @Input() profile: any;
  @Input() rollNumber: string = '';
  @Input() token: string = '';
  @Input() canEdit = false;
  @Output() refresh = new EventEmitter<void>();

  editOpen = false;
  deleting = false;
  platforms = PLATFORMS;

  constructor(private api: ApiService, private toastService: ToastService) {}

  ngOnInit() {}

  async handleDelete() {
    if (!confirm('Remove all coding profiles for this student?')) return;
    this.deleting = true;

    try {
      await this.api.deleteCodingProfile(this.token, this.rollNumber).toPromise();
      this.toastService.showToast('Coding profiles removed.', 'success');
      this.refresh.emit();
    } catch (err: any) {
      this.toastService.showToast(err.message || 'Failed to delete.', 'error');
    } finally {
      this.deleting = false;
    }
  }

  getPlatformValue(key: string): string {
    return this.profile?.[key] || '';
  }
}
