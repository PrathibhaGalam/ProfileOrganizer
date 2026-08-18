import { Component, Input, Output, EventEmitter, OnInit, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { ToastService } from '../../services/toast.service';
import { ModalComponent } from '../ui/modal/modal.component';

@Component({
  selector: 'app-upload-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, ModalComponent],
  template: `
    <app-modal [isOpen]="isOpen" [title]="title" (close)="onClose()">
      <label class="file-input-label">
        <input
          #fileInput
          type="file"
          accept="application/pdf,image/*"
          (change)="handleFileChange($event)"
        />
        <ng-container *ngIf="file; else noFile">
          <span style="font-size: 2rem">📄</span>
          <span style="font-weight: 600; color: var(--text-primary)">{{ file.name }}</span>
          <span style="font-size: 0.75rem">({{ (file.size / 1024).toFixed(1) }} KB) — click to change</span>
        </ng-container>
        <ng-template #noFile>
          <span style="font-size: 2rem">📁</span>
          <span>Click to choose a PDF or image</span>
        </ng-template>
      </label>

      <div class="form-group">
        <label class="form-label" for="attach-desc">Description / Label</label>
        <input
          id="attach-desc"
          class="form-input"
          [(ngModel)]="desc"
          placeholder="e.g. HackerRank Gold Certificate"
        />
      </div>

      <div modal-footer style="display: flex; gap: 12px; margin-top: 16px">
        <button class="btn btn-secondary" (click)="onClose()" type="button">
          Cancel
        </button>
        <button class="btn btn-primary" (click)="handleUpload($event)" [disabled]="!file || uploading">
          <span *ngIf="uploading" class="spinner" style="width: 16px; height: 16px; border-width: 2px; margin-right: 8px"></span>
          {{ uploading ? 'Uploading…' : '⬆️ Upload' }}
        </button>
      </div>
    </app-modal>
  `,
})
export class UploadModalComponent implements OnInit {
  @Input() isOpen = false;
  @Input() title = '';
  @Output() close = new EventEmitter<void>();
  @Output() upload = new EventEmitter<{ file: File; desc: string }>();
  @ViewChild('fileInput') fileInput!: ElementRef;

  file: File | null = null;
  desc = '';
  uploading = false;

  ngOnInit() {}

  handleFileChange(event: any) {
    const f = event.target.files?.[0];
    if (f) {
      this.file = f;
      if (!this.desc) {
        this.desc = f.name.replace(/\.[^.]+$/, '');
      }
    }
  }

  async handleUpload(e: Event) {
    e.preventDefault();
    if (!this.file) return;
    this.uploading = true;
    try {
      this.upload.emit({ file: this.file, desc: this.desc || this.file.name });
      this.reset();
      this.onClose();
    } finally {
      this.uploading = false;
    }
  }

  reset() {
    this.file = null;
    this.desc = '';
  }

  onClose() {
    this.reset();
    this.close.emit();
  }
}

@Component({
  selector: 'app-attachments-panel',
  standalone: true,
  imports: [CommonModule, UploadModalComponent],
  templateUrl: './attachments-panel.component.html',
  styleUrls: ['./attachments-panel.component.css'],
})
export class AttachmentsPanelComponent implements OnInit {
  @Input() type = 'certificate';
  @Input() files: any[] = [];
  @Input() rollNumber: string = '';
  @Input() token: string = '';
  @Input() canEdit = false;
  @Output() refresh = new EventEmitter<void>();

  uploadOpen = false;
  deletingDesc: string | null = null;

  constructor(private api: ApiService, private toastService: ToastService) {}

  ngOnInit() {}

  get isCert(): boolean {
    return this.type === 'certificate';
  }

  get label(): string {
    return this.isCert ? 'Certificate' : 'Achievement';
  }

  get labelPl(): string {
    return this.isCert ? 'Certificates' : 'Achievements';
  }

  get icon(): string {
    return this.isCert ? '🏆' : '🥇';
  }

  async handleUpload(data: { file: File; desc: string }) {
    try {
      if (this.isCert) {
        await this.api.uploadCertificate(this.token, this.rollNumber, data.file, data.desc).toPromise();
      } else {
        await this.api.uploadAchievement(this.token, this.rollNumber, data.file, data.desc).toPromise();
      }
      this.toastService.showToast(`${this.label} uploaded!`, 'success');
      this.refresh.emit();
    } catch (err: any) {
      this.toastService.showToast(err.message || 'Upload failed.', 'error');
    }
  }

  async handleDelete(desc: string) {
    if (!confirm(`Delete "${desc}"? This cannot be undone.`)) return;
    this.deletingDesc = desc;

    try {
      if (this.isCert) {
        await this.api.deleteCertificate(this.token, this.rollNumber, desc).toPromise();
      } else {
        await this.api.deleteAchievement(this.token, this.rollNumber, desc).toPromise();
      }
      this.toastService.showToast(`${this.label} deleted.`, 'success');
      this.refresh.emit();
    } catch (err: any) {
      this.toastService.showToast(err.message || 'Delete failed.', 'error');
    } finally {
      this.deletingDesc = null;
    }
  }

  getUrl(id: string): string {
    return this.isCert ? this.api.getCertificateUrl(id) : this.api.getAchievementUrl(id);
  }
}
