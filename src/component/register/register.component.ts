import { Component, inject, signal, ViewChild } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { AuthService } from '../../core /services/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './register.component.html',
  styleUrl: './register.component.css'
})
export class RegisterComponent {

  private authService = inject(AuthService);
  private router = inject(Router);
  
  @ViewChild('registerForm') registerForm!: NgForm;
  
  userData = {
    name: '',
    email: '',
    password: '',
    role: ''
  };
  
  confirmPassword = '';
  acceptTerms = false;
  
  isLoading = signal(false);
  serverError = signal('');
  registerSuccess = signal(false);
  
  checkPasswordMatch() {
    // This method is called on input to trigger validation
    // The template handles the display
  }
  
  onSubmit(form: NgForm) {
    // Check if form is valid
    if (form.invalid) {
      // Mark all fields as touched to show validation errors
      Object.keys(form.controls).forEach(key => {
        const control = form.controls[key];
        control.markAsTouched();
      });
      return;
    }
    
    // Check password match
    if (this.userData.password !== this.confirmPassword) {
      this.serverError.set('Passwords do not match');
      return;
    }
    
    this.isLoading.set(true);
    this.serverError.set('');
    
    // Prepare registration data (remove confirmPassword)
    const registerData = {
      name: this.userData.name,
      email: this.userData.email,
      password: this.userData.password,
      role: this.userData.role
    };
    
    this.authService.register(registerData).subscribe({
      next: (response) => {
        this.isLoading.set(false);
        this.registerSuccess.set(true);
        
        // Redirect to login after 2 seconds
        setTimeout(() => {
          this.router.navigate(['/login']);
        }, 2000);
      },
      error: (error) => {
        this.isLoading.set(false);
        this.serverError.set(error.message || 'Registration failed. Please try again.');
      }
    });
  }
  
  // Helper method to reset form
  resetForm() {
    this.registerForm.resetForm();
    this.userData = {
      name: '',
      email: '',
      password: '',
      role: ''
    };
    this.confirmPassword = '';
    this.acceptTerms = false;
    this.serverError.set('');
  }

}



