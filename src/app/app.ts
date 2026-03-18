import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { TopbarComponent } from '@/app/shared/components/Topbar/topbar.component';
import { ToastComponent } from '@/app/shared/components/Toast/toast.component';
import { LoadingComponent } from '@/app/shared/components/Loading/loading.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, TopbarComponent, ToastComponent, LoadingComponent],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly title = signal('nutrition-tracker');
}
