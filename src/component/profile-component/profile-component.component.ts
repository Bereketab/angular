import { Component, inject, signal } from '@angular/core';
import { AuthService } from '../../core /services/auth.service';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-profile-component',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './profile-component.component.html',
  styleUrl: './profile-component.component.css'
})
export class ProfileComponentComponent {


  protected authService = inject(AuthService);
  
  profileData = {
    name: '',
    email: '',
    bio: '',
    location: '',
    website: ''
  };
  
  isSaving = signal(false);
  saveSuccess = signal(false);
  memberSince = 'January 2024';

  ngOnInit() {
    const user = this.authService.currentUser();
    if (user) {
      this.profileData = {
        name: user.name,
        email: user.email,
        bio: 'Software developer passionate about Angular and modern web technologies.',
        location: 'San Francisco, CA',
        website: 'https://example.com'
      };
    }
  }

  saveProfile() {
    this.isSaving.set(true);
    this.saveSuccess.set(false);
    
    // Simulate API call
    setTimeout(() => {
      console.log('Profile saved:', this.profileData);
      this.isSaving.set(false);
      this.saveSuccess.set(true);
      
      // Hide success message after 3 seconds
      setTimeout(() => {
        this.saveSuccess.set(false);
      }, 3000);
    }, 1000);
  }
}


