import { Component, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { LoginService } from 'src/app/services/login.service';
import { ToastService } from 'src/app/services/toast.service';

type RegistrationStep = 'form' | 'emailOtp' | 'phoneOtp' | 'confirm';

@Component({
  selector: 'app-registration',
  templateUrl: './registration.component.html',
  styleUrls: ['./registration.component.css']
})
export class RegistrationComponent implements OnDestroy {

  // ─── Form Fields ────────────────────────────────────────────────────────────
  name: string = '';
  email: string = '';
  phone: string = '';
  password: string = '';
  role: string = 'patient';
  showPassword: boolean = false;

  // ─── OTP State ──────────────────────────────────────────────────────────────
  currentStep: RegistrationStep = 'form';
  emailOtp: string = '';
  phoneOtp: string = '';
  otpLoading: boolean = false;
  resendCooldown: number = 0;
  private cooldownTimer: any;
  emailValidated: boolean = false;
  phoneValidated: boolean = false;

  // ─── Subscriptions ──────────────────────────────────────────────────────────
  private subscriptions: Subscription = new Subscription();

  // ─── Regex ──────────────────────────────────────────────────────────────────
  private readonly emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  private readonly phoneRegex = /^\+?[1-9]\d{9,14}$/;

  constructor(
    private loginService: LoginService,
    private router: Router,
    private toastService: ToastService
  ) {}

  togglePassword() {
    this.showPassword = !this.showPassword;
  }

  // ─── Validate Email Format ──────────────────────────────────────────────
  isEmailValid(): boolean {
    return this.email ? this.emailRegex.test(this.email) : false;
  }

  // ─── Validate Phone Format ──────────────────────────────────────────────
  isPhoneValid(): boolean {
    return this.phone ? this.phoneRegex.test(this.phone) : false;
  }

  // ─── Send OTP to Email and Show Modal ───────────────────────────────────
  validateEmailOtp() {
    if (!this.isEmailValid()) {
      this.toastService.error('Invalid email format');
      return;
    }
    this.sendEmailOtp();
  }

  // ─── Send OTP to Phone and Show Modal ───────────────────────────────────
  validatePhoneOtp() {
    if (!this.isPhoneValid()) {
      this.toastService.error('Invalid phone number. Use format: +919876543210 or 9876543210');
      return;
    }
    this.sendPhoneOtp();
  }

  // ─── Step 1: Validate form and proceed to registration ──────────────────
  onSignUpClick(event: Event) {
    event.preventDefault();

    // Basic required fields
    if (!this.name.trim()) {
      this.toastService.error('Name is required');
      return;
    }

    if (!this.emailValidated && !this.phoneValidated) {
      if (this.email && this.isEmailValid()) {
        this.toastService.info('Sending OTP to your email for verification');
        this.validateEmailOtp();
        return;
      }
      if (this.phone && this.isPhoneValid()) {
        this.toastService.info('Sending OTP to your phone for verification');
        this.validatePhoneOtp();
        return;
      }
      this.toastService.error('Please validate at least one contact (email or phone)');
      return;
    }

    if (this.password.length < 8) {
      this.toastService.error('Password must be at least 8 characters');
      return;
    }
    if (!this.role) {
      this.toastService.error('Please select a role');
      return;
    }

    // Proceed to confirmation if at least one is validated
    this.currentStep = 'confirm';
  }

  // ─── Send Email OTP ──────────────────────────────────────────────────────
  sendEmailOtp() {
    this.otpLoading = true;
    this.subscriptions.add(
      this.loginService.sendOtp(this.email, 'email').subscribe({
        next: (res: any) => {
          this.otpLoading = false;
          if (res?.success) {
            this.toastService.success(`OTP sent to ${this.email}`);
            this.currentStep = 'emailOtp';
            this.startResendCooldown();
          } else {
            this.toastService.error(res?.message || 'Failed to send OTP');
          }
        },
        error: () => {
          this.otpLoading = false;
          this.toastService.error('Failed to send OTP. Please try again.');
        }
      })
    );
  }

  // ─── Verify Email OTP ────────────────────────────────────────────────────
  verifyEmailOtp() {
    if (!this.emailOtp || this.emailOtp.length !== 6) {
      this.toastService.error('Please enter the 6-digit OTP');
      return;
    }
    this.otpLoading = true;
    this.subscriptions.add(
      this.loginService.verifyOtp(this.email, this.emailOtp, 'email').subscribe({
        next: (res: any) => {
          this.otpLoading = false;
          if (res?.success) {
            this.toastService.success('Email verified successfully!');
            this.emailValidated = true;
            this.emailOtp = '';
            this.currentStep = 'form';
            // If phone is also provided but not validated, suggest validating it
            if (this.phone && !this.phoneValidated) {
              this.toastService.info('Please validate your phone number too');
            }
          } else {
            this.toastService.error(res?.message || 'Invalid OTP. Please try again.');
          }
        },
        error: () => {
          this.otpLoading = false;
          this.toastService.error('OTP verification failed. Please try again.');
        }
      })
    );
  }

  // ─── Send Phone OTP ──────────────────────────────────────────────────────
  sendPhoneOtp() {
    this.otpLoading = true;
    this.subscriptions.add(
      this.loginService.sendOtp(this.phone, 'phone').subscribe({
        next: (res: any) => {
          this.otpLoading = false;
          if (res?.success) {
            this.toastService.success(`OTP sent to ${this.phone}`);
            this.currentStep = 'phoneOtp';
            this.startResendCooldown();
          } else {
            this.toastService.error(res?.message || 'Failed to send OTP');
          }
        },
        error: () => {
          this.otpLoading = false;
          this.toastService.error('Failed to send OTP. Please try again.');
        }
      })
    );
  }

  // ─── Verify Phone OTP ────────────────────────────────────────────────────
  verifyPhoneOtp() {
    if (!this.phoneOtp || this.phoneOtp.length !== 6) {
      this.toastService.error('Please enter the 6-digit OTP');
      return;
    }
    this.otpLoading = true;
    this.subscriptions.add(
      this.loginService.verifyOtp(this.phone, this.phoneOtp, 'phone').subscribe({
        next: (res: any) => {
          this.otpLoading = false;
          if (res?.success) {
            this.toastService.success('Phone number verified successfully!');
            this.phoneValidated = true;
            this.phoneOtp = '';
            this.currentStep = 'form';
          } else {
            this.toastService.error(res?.message || 'Invalid OTP. Please try again.');
          }
        },
        error: () => {
          this.otpLoading = false;
          this.toastService.error('OTP verification failed. Please try again.');
        }
      })
    );
  }

  // ─── Step Final: Register ────────────────────────────────────────────────
  confirmRegistration() {
    this.otpLoading = true;
    this.subscriptions.add(
      this.loginService.registration(this.name, this.email, this.phone, this.password, this.role)
        .subscribe({
          next: (res: any) => {
            this.otpLoading = false;
            if (res?.success) {
              this.toastService.success(res.message);
              this.router.navigate(['/login']);
            } else {
              this.toastService.error(res?.message || 'Registration failed');
              this.currentStep = 'form';
            }
          },
          error: () => {
            this.otpLoading = false;
            this.toastService.error('Registration failed. Please try again.');
            this.currentStep = 'form';
          }
        })
    );
  }

  // ─── Resend OTP ──────────────────────────────────────────────────────────
  resendOtp() {
    if (this.resendCooldown > 0) return;
    if (this.currentStep === 'emailOtp') {
      this.sendEmailOtp();
    } else if (this.currentStep === 'phoneOtp') {
      this.sendPhoneOtp();
    }
  }

  // ─── Cooldown Timer ──────────────────────────────────────────────────────
  private startResendCooldown(seconds: number = 30) {
    this.resendCooldown = seconds;
    clearInterval(this.cooldownTimer);
    this.cooldownTimer = setInterval(() => {
      this.resendCooldown--;
      if (this.resendCooldown <= 0) clearInterval(this.cooldownTimer);
    }, 1000);
  }

  // ─── Close / Cancel ──────────────────────────────────────────────────────
  closeModal() {
    this.currentStep = 'form';
    this.emailOtp = '';
    this.phoneOtp = '';
  }

  // ─── Reset Validation ────────────────────────────────────────────────────
  resetValidation() {
    this.emailValidated = false;
    this.phoneValidated = false;
    this.email = '';
    this.phone = '';
    this.emailOtp = '';
    this.phoneOtp = '';
  }



  ngOnDestroy() {
    this.subscriptions.unsubscribe();
    clearInterval(this.cooldownTimer);
  }
}
