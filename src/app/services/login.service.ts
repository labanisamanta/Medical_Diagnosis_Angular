import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { ApiRestHelperService } from './api-rest-helper.service';

@Injectable({
  providedIn: 'root'
})
export class LoginService {

  constructor(
    private http: HttpClient,
    private api: ApiRestHelperService
  ) {}

  // ─── Registration ──────────────────────────────────────────────────────────
  public registration(
    name: string,
    email: string,
    phone: string,
    password: string,
    role: string
  ): Observable<any> {
    const payload: any = { name, password, role };
    if (email) payload['email'] = email.toLowerCase().trim();
    if (phone) payload['phone'] = phone.trim();
    return this.http.post<any>(this.api.domain + 'register', payload);
  }

  // ─── Login ─────────────────────────────────────────────────────────────────
  public login(emailOrPhone: string, password: string): Observable<any> {
    return this.http.post<any>(this.api.domain + 'login', {
      emailOrPhone: emailOrPhone.trim(),
      password
    });
  }

  // ─── Send OTP ──────────────────────────────────────────────────────────────
  // type: 'email' | 'phone'
  public sendOtp(contact: string, type: 'email' | 'phone'): Observable<any> {
    return this.http.post<any>(this.api.domain + 'otp/send', {
      contact: contact.trim(),
      type
    });
  }

  // ─── Verify OTP ────────────────────────────────────────────────────────────
  public verifyOtp(contact: string, otp: string, type: 'email' | 'phone'): Observable<any> {
    return this.http.post<any>(this.api.domain + 'otp/verify', {
      contact: contact.trim(),
      otp: otp.trim(),
      type
    });
  }
}
