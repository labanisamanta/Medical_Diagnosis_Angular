import { Component, OnDestroy, OnInit, Inject } from '@angular/core';
import { Subscription } from 'rxjs';
import { ToastMessage, ToastService } from 'src/app/services/toast.service';

@Component({
  selector: 'app-toast',
  templateUrl: './toast.component.html',
  styleUrls: ['./toast.component.css']
})
export class ToastComponent implements OnInit, OnDestroy{
  showToast: boolean = false;
  toastMessage: string = '';
  toastType: 'success' | 'error' | 'info' | 'warning' = 'info';
  private toastSubscription: Subscription = new Subscription();
  private timeoutId: any;

  constructor(@Inject(ToastService) private toastService: ToastService) {}

  ngOnInit(): void {
    this.toastSubscription = this.toastService.toast$.subscribe((toast: ToastMessage) => {
      this.displayToast(toast);
    });
  }

  displayToast(toast: ToastMessage) {
    // Clear any existing timeout
    if (this.timeoutId) {
      clearTimeout(this.timeoutId);
    }

    this.toastMessage = toast.message;
    this.toastType = toast.type;
    this.showToast = true;

    const duration = toast.duration || 3000;
    this.timeoutId = setTimeout(() => {
      this.showToast = false;
    }, duration);
  }

  ngOnDestroy() {
    this.toastSubscription.unsubscribe();
    if (this.timeoutId) {
      clearTimeout(this.timeoutId);
    }
  }
}
