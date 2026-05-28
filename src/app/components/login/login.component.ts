import { Component, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { LoginService } from 'src/app/services/login.service';
import { ToastService } from 'src/app/services/toast.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent implements OnDestroy {

  // ─── Form Fields ────────────────────────────────────────────────────────────
  public emailOrPhone: string = '';    // single field for email or phone
  public password: string = '';
  public showPassword: boolean = false;
  public showConfirmModal: boolean = false;

  private loginSubscription: Subscription = new Subscription();

  // ─── Regex ──────────────────────────────────────────────────────────────────
  private readonly emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  private readonly phoneRegex = /^\+?[1-9]\d{9,14}$/;

  constructor(
    private router: Router,
    private loginService: LoginService,
    private toastService: ToastService
  ) {}

  goToReg() {
    this.router.navigate(['/registration']);
  }

  togglePassword() {
    this.showPassword = !this.showPassword;
  }

  // ─── Validate before opening confirm modal ───────────────────────────────
  private validateData(): boolean {
    if (!this.emailOrPhone.trim()) {
      this.toastService.error('Email or phone number is required');
      return false;
    }
    const isEmail = this.emailRegex.test(this.emailOrPhone.trim());
    const isPhone = this.phoneRegex.test(this.emailOrPhone.trim());
    if (!isEmail && !isPhone) {
      this.toastService.error('Enter a valid email address or phone number');
      return false;
    }
    if (!this.password) {
      this.toastService.error('Password is required');
      return false;
    }
    return true;
  }

  onSignInClick(event: Event) {
    event.preventDefault();
    if (this.validateData()) {
      this.showConfirmModal = true;
    }
  }

  closeModal() {
    this.showConfirmModal = false;
  }

  confirmLogin() {
    this.showConfirmModal = false;
    this.login();
  }

  // ─── Login API Call ──────────────────────────────────────────────────────
  login() {
    this.loginSubscription = this.loginService.login(this.emailOrPhone, this.password)
      .subscribe({
        next: (res: any) => {
          if (res?.success) {
            // Store safe user info in localStorage
            if (res.data?.name)  localStorage.setItem('userName', res.data.name);
            if (res.data?.role)  localStorage.setItem('userRole', res.data.role);
            if (res.data?.email) localStorage.setItem('userEmail', res.data.email);
            if (res.data?.phone) localStorage.setItem('userPhone', res.data.phone);
            localStorage.setItem('token', res.token);

            this.toastService.success(res.message);
            setTimeout(() => this.router.navigate(['/home']), 1500);
          } else {
            this.toastService.error(res?.message || 'Login failed');
          }
        },
        error: (err: any) => {
          console.error('Login Error:', err);
          this.toastService.error('An error occurred. Please try again.');
        }
      });
  }

  ngOnDestroy() {
    this.loginSubscription.unsubscribe();
  }
}
