import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AvatarComponent } from '../ui/avatar/avatar.component';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, AvatarComponent],
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.css'],
})
export class HeaderComponent {
  @Input() session: any;
  @Output() logout = new EventEmitter<void>();

  get isAdmin(): boolean {
    return this.session?.role === 'Admin';
  }

  onLogout() {
    this.logout.emit();
  }
}
