// services/theme.service.ts (alternative with DOCUMENT)
import { Injectable, signal, WritableSignal, effect, Inject } from '@angular/core';
import { DOCUMENT } from '@angular/common';

export type Theme = 'light' | 'dark';

@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  private themeSignal: WritableSignal<Theme> = signal<Theme>('light');
  
  // Expose readonly signal
  theme = this.themeSignal.asReadonly();

  constructor(@Inject(DOCUMENT) private document: Document) {
    // Check if we're in browser environment
    const isBrowser = typeof window !== 'undefined' && typeof localStorage !== 'undefined';
    
    // Load saved theme from localStorage (only in browser)
    if (isBrowser) {
      const savedTheme = localStorage.getItem('theme') as Theme | null;
      if (savedTheme && (savedTheme === 'light' || savedTheme === 'dark')) {
        this.themeSignal.set(savedTheme);
      } else {
        // Check system preference
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        this.themeSignal.set(prefersDark ? 'dark' : 'light');
      }
    }
    
    // Apply theme changes
    effect(() => {
      const currentTheme = this.themeSignal();
      
      if (isBrowser) {
        // Update localStorage
        localStorage.setItem('theme', currentTheme);
        
        // Update document body class
        this.document.body.classList.toggle('dark-theme', currentTheme === 'dark');
        
        // Update root element for CSS variables
        const root = this.document.documentElement;
        if (currentTheme === 'dark') {
          root.style.setProperty('--bg-primary', '#121212');
          root.style.setProperty('--bg-secondary', '#1e1e2f');
          root.style.setProperty('--text-primary', '#e0e0e0');
          root.style.setProperty('--border-color', '#2d2d3a');
        } else {
          root.style.setProperty('--bg-primary', '#ffffff');
          root.style.setProperty('--bg-secondary', '#f8f9fa');
          root.style.setProperty('--text-primary', '#212529');
          root.style.setProperty('--border-color', '#e0e0e0');
        }
      }
    });
  }

  toggleTheme(): void {
    this.themeSignal.update(current => current === 'light' ? 'dark' : 'light');
  }

  setTheme(theme: Theme): void {
    this.themeSignal.set(theme);
  }
}