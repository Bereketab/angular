import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { UserService } from '../../core /services/user.service';
import { User } from '../user-list/user-list.component';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-user-detail',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './user-detail.component.html',
  styleUrl: './user-detail.component.css'
})

export class UserDetailsComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private userService = inject(UserService);
  
  user = signal<User | null>(null);
  loading = signal(true);
  userId = signal<string | null>(null);
  
  ngOnInit() {
    // Two ways to get route params - showing the requested snapshot method:
    
    // Method 1: Snapshot (requested in requirements)
    this.userId.set(this.route.snapshot.paramMap.get('id'));
    
    // Method 2: Observable (better for dynamic changes)
    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      this.userId.set(id);
      if (id) {
        this.loadUserDetails(parseInt(id, 10));
      }
    });
  }
  
  loadUserDetails(id: number) {
    this.loading.set(true);
    this.userService.getUser(id).subscribe({
      next: (user) => {
        this.user.set(user);
        this.loading.set(false);
      },
      error: (error) => {
        console.error('Error loading user:', error);
        this.loading.set(false);
        this.user.set(null);
      }
    });
  }
  
  goBack() {
    this.router.navigate(['/users']);
  }
  
  editUser() {
    this.router.navigate(['/users', this.user()!.id, 'edit']);
  }
  
  deleteUser() {
    if (confirm(`Are you sure you want to delete ${this.user()!.name}?`)) {
      this.userService.deleteUser(this.user()!.id).subscribe({
        next: () => {
          this.router.navigate(['/users']);
        },
        error: (error) => {
          console.error('Error deleting user:', error);
          alert('Failed to delete user');
        }
      });
    }
  }
}