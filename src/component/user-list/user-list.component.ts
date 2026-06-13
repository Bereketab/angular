import { Component, inject, OnInit, OnDestroy, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { BehaviorSubject, Subject, switchMap, debounceTime, distinctUntilChanged, catchError, of, takeUntil } from 'rxjs';
import { AuthService } from '../../core /services/auth.service';
import { UserService } from '../../core /services/user.service';

export interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  createdAt: string;
  status?: string;
}


@Component({
  selector: 'app-user-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './user-list.component.html',
  styleUrl: './user-list.component.css'
})



export class UserListComponent implements OnInit, OnDestroy {
  private userService = inject(UserService);
  protected authService = inject(AuthService);
  
  // BehaviorSubjects for state management
  private searchSubject = new BehaviorSubject<string>('');
  private pageSubject = new BehaviorSubject<number>(1);
  private pageSizeSubject = new BehaviorSubject<number>(10);
  private destroy$ = new Subject<void>();
  
  // Signals for UI state
  loading = signal(false);
  users = signal<User[]>([]);
  
  // Public properties
  searchTerm = '';
  currentPage = 1;
  pageSize = 10;
  totalUsers = 0;
  totalPages = 0;
  
  
  
  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
    this.searchSubject.complete();
    this.pageSubject.complete();
    this.pageSizeSubject.complete();
  }
  // In user-list.component.ts, add this method temporarily
ngOnInit() {
  this.setupUserStream();
  
  // Debug: Check if service is working
  this.userService.getUsers('', 1, 10).subscribe({
    next: (result) => {
      console.log('Users loaded:', result.users);
      console.log('Total users:', result.total);
    },
    error: (error) => {
      console.error('Error loading users:', error);
    }
  });
}
  private setupUserStream() {
    // Combine search, page, and pageSize streams
    this.searchSubject.pipe(
      debounceTime(300), // Wait for user to stop typing
      distinctUntilChanged(), // Only emit if value changed
      switchMap(search => {
        // Reset to page 1 when search changes
        this.pageSubject.next(1);
        return this.pageSubject.pipe(
          switchMap(page => {
            return this.pageSizeSubject.pipe(
              switchMap(pageSize => {
                this.loading.set(true);
                return this.userService.getUsers(search, page, pageSize).pipe(
                  catchError(error => {
                    console.error('Error loading users:', error);
                    this.loading.set(false);
                    return of({ users: [], total: 0 });
                  })
                );
              })
            );
          })
        );
      }),
      takeUntil(this.destroy$)
    ).subscribe(result => {
      this.users.set(result.users);
      this.totalUsers = result.total;
      this.totalPages = Math.ceil(this.totalUsers / this.pageSize);
      this.loading.set(false);
    });
    
    // Initial load
    this.searchSubject.next('');
  }
  
  onSearchChange(search: string) {
    this.searchTerm = search;
    this.searchSubject.next(search);
  }
  
  goToPage(page: number) {
    if (page < 1 || page > this.totalPages || page === this.currentPage) {
      return;
    }
    this.currentPage = page;
    this.pageSubject.next(page);
  }
  
  onPageSizeChange(event: Event) {
    const select = event.target as HTMLSelectElement;
    this.pageSize = parseInt(select.value, 10);
    this.pageSizeSubject.next(this.pageSize);
    this.currentPage = 1;
    this.pageSubject.next(1);
  }
  
  getPageNumbers(): number[] {
    const pages: number[] = [];
    const maxVisible = 5;
    
    if (this.totalPages <= maxVisible) {
      for (let i = 1; i <= this.totalPages; i++) {
        pages.push(i);
      }
    } else {
      let start = Math.max(1, this.currentPage - 2);
      let end = Math.min(this.totalPages, start + maxVisible - 1);
      
      if (end - start < maxVisible - 1) {
        start = Math.max(1, end - maxVisible + 1);
      }
      
      for (let i = start; i <= end; i++) {
        pages.push(i);
      }
    }
    
    return pages;
  }
  
  clearSearch() {
    this.searchTerm = '';
    this.onSearchChange('');
  }
  
  viewUser(id: number) {
    console.log('View user:', id);
    // Navigate to user details
  }
  
  editUser(id: number) {
    console.log('Edit user:', id);
    // Navigate to edit form
  }
  
  deleteUser(id: number) {
    if (confirm('Are you sure you want to delete this user?')) {
      this.userService.deleteUser(id).subscribe({
        next: () => {
          // Refresh the list
          this.searchSubject.next(this.searchTerm);
        },
        error: (error) => {
          console.error('Error deleting user:', error);
          alert('Failed to delete user');
        }
      });
    }
  }
}


