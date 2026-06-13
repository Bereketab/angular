import { Component, inject, signal } from '@angular/core';
import { AuthService } from '../../core /services/auth.service';

@Component({
  selector: 'app-dash-board-component',
  standalone: true,
  imports: [],
  templateUrl: './dash-board-component.component.html',
  styleUrl: './dash-board-component.component.css'
})
export class DashBoardComponentComponent {
   protected authService = inject(AuthService);
  
  // Simulated stats using signals
  stats = {
    totalVisits: signal(1247),
    completedTasks: signal(342),
    pendingTasks: signal(18),
    rating: signal(4.8)
  };

  recentActivities = signal([
    { id: 1, icon: '📝', text: 'Completed project documentation', time: '2 hours ago' },
    { id: 2, icon: '💬', text: 'Commented on issue #123', time: '5 hours ago' },
    { id: 3, icon: '🔧', text: 'Updated profile settings', time: '1 day ago' },
    { id: 4, icon: '📊', text: 'Generated monthly report', time: '2 days ago' },
  ]);

}
