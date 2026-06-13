// services/user.service.ts
import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../environments/environment';

export interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  createdAt: string;
  status?: string;
  password?: string;
}

export interface UsersResponse {
  users: User[];
  total: number;
}

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private http = inject(HttpClient);
  private apiUrl = environment.apiUrl;

// If you don't need to remove password, simplify the map:

getUsers(search: string = '', page: number = 1, pageSize: number = 10): Observable<UsersResponse> {
  let params = new HttpParams()
    .set('_page', page.toString())
    .set('_limit', pageSize.toString());
  
  if (search) {
    params = params.set('q', search);
  }
  
  return this.http.get<User[]>(`${this.apiUrl}/users`, { 
    params,
    observe: 'response'
  }).pipe(
    map(response => {
      const users = response.body || [];
      const total = parseInt(response.headers.get('X-Total-Count') || '0', 10);
      
      // Just return users without trying to remove password
      return {
        users: users,
        total: total
      };
    })
  );
}

// services/user.service.ts - Add this method

searchUsers(searchTerm: string): Observable<User[]> {
  return this.http.get<User[]>(`${this.apiUrl}/users?q=${searchTerm}`).pipe(
    map(users => users.map(({ password, ...user }) => user))
  );
}

getUser(id: number): Observable<User> {
  return this.http.get<User>(`${this.apiUrl}/users/${id}`);
}

  createUser(user: Partial<User>): Observable<User> {
    return this.http.post<User>(`${this.apiUrl}/users`, user);
  }

  updateUser(id: number, user: Partial<User>): Observable<User> {
    return this.http.put<User>(`${this.apiUrl}/users/${id}`, user);
  }

  deleteUser(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/users/${id}`);
  }
}