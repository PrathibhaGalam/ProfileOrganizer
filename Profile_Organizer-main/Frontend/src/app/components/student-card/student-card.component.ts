import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { ToastService } from '../../services/toast.service';
import { AvatarComponent } from '../ui/avatar/avatar.component';
import { CodingProfilePanelComponent } from '../coding-profile-panel/coding-profile-panel.component';
import { AttachmentsPanelComponent } from '../attachments-panel/attachments-panel.component';
import { EditProfileModalComponent } from '../edit-profile-modal/edit-profile-modal.component';

@Component({
  selector: 'app-student-card',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    AvatarComponent,
    CodingProfilePanelComponent,
    AttachmentsPanelComponent,
    EditProfileModalComponent,
  ],
  templateUrl: './student-card.component.html',
  styleUrls: ['./student-card.component.css'],
})
export class StudentCardComponent implements OnInit {
  @Input() student: any;
  @Input() token: string = '';
  @Input() isAdmin = false;
  @Input() isOwnProfile = false;
  @Output() refresh = new EventEmitter<void>();

  editOpen = false;

  constructor(private api: ApiService, private toastService: ToastService) {}

  ngOnInit() {}

  get canEdit(): boolean {
    return this.isAdmin || this.isOwnProfile;
  }

  onRefresh() {
    this.refresh.emit();
  }
}
