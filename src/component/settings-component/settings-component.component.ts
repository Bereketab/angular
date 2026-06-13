import { Component, inject, signal } from '@angular/core';
import { ThemeService } from '../../core /services/theme.service';
import { AuthService } from '../../core /services/auth.service';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-settings-component',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './settings-component.component.html',
  styleUrl: './settings-component.component.css'
})
export class SettingsComponentComponent {

  protected themeService = inject(ThemeService);
  private authService = inject(AuthService);
  
  settings = {
    emailNotifications: true,
    pushNotifications: false,
    weeklyDigest: true,
    profileVisibility: 'public',
    showOnlineStatus: true
  };
  
  isSaving = signal(false);
  saveSuccess = signal(false);
  showDeleteModal = signal(false);

  setTheme(theme: 'light' | 'dark') {
    this.themeService.setTheme(theme);
  }

  saveSettings() {
    this.isSaving.set(true);
    this.saveSuccess.set(false);
    
    // Simulate API call
    setTimeout(() => {
      console.log('Settings saved:', this.settings);
      this.isSaving.set(false);
      this.saveSuccess.set(true);
      
      setTimeout(() => {
        this.saveSuccess.set(false);
      }, 3000);
    }, 800);
  }

  confirmDelete() {
    this.showDeleteModal.set(true);
  }

  closeModal() {
    this.showDeleteModal.set(false);
  }

  deleteAccount() {
    console.log('Account deleted');
    this.closeModal();
    this.authService.logout();
    // Navigate to login page (you'll need Router injected)
  }

}




