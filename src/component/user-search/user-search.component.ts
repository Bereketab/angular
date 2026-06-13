import { Component, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Subject, debounceTime, distinctUntilChanged, switchMap, of, catchError, takeUntil } from 'rxjs';
import { UserService } from '../../core /services/user.service';
import { User } from '../user-list/user-list.component';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-user-search',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './user-search.component.html',
  styleUrl: './user-search.component.css'
})
export class UserSearchComponent implements OnInit, OnDestroy {
  private userService = inject(UserService);
  
  searchControl = new FormControl('');
  searchResults = signal<User[]>([]);
  searching = signal(false);
  
  private destroy$ = new Subject<void>();

  ngOnInit() {
    // The magic: valueChanges + debounceTime + distinctUntilChanged + switchMap
    this.searchControl.valueChanges.pipe(
      debounceTime(500),           // Wait 500ms after user stops typing
      distinctUntilChanged(),      // Only search if value actually changed
      switchMap(searchTerm => {    // Cancel previous request, start new one
        if (!searchTerm || searchTerm.length < 2) {
          this.searchResults.set([]);
          this.searching.set(false);
          return of([]);
        }
        
        this.searching.set(true);
        return this.userService.searchUsers(searchTerm).pipe(
          catchError(error => {
            console.error('Search error:', error);
            return of([]);
          })
        );
      }),
      takeUntil(this.destroy$)
    ).subscribe(results => {
      this.searchResults.set(results);
      this.searching.set(false);
    });
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  clearSearch() {
    this.searchControl.setValue('');
    this.searchResults.set([]);
  }

  searchExample(term: string) {
    this.searchControl.setValue(term);
  }
}

