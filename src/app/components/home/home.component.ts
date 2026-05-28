import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { ApiRestHelperService } from 'src/app/services/api-rest-helper.service';

interface HealthTip {
  icon: string;
  title: string;
  desc: string;
  color: string;
}

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent implements OnInit {
  isLoggedIn: boolean = false;
  username: string | null = null;

  // Dashboard stats
  stats = [
    { label: 'Tests Available', value: '500+', icon: '🧪', color: '#0ea5e9' },
    { label: 'AI Diagnoses Today', value: '1,240', icon: '🤖', color: '#8b5cf6' },
    { label: 'Patients Served', value: '50K+', icon: '👥', color: '#14b8a6' },
    { label: 'Accuracy Rate', value: '94%', icon: '🎯', color: '#f97316' }
  ];

  // Health tips
  healthTips: HealthTip[] = [
    { icon: '💧', title: 'Stay Hydrated', desc: 'Drink at least 8 glasses of water daily to maintain optimal body function.', color: '#0ea5e9' },
    { icon: '🏃', title: 'Daily Exercise', desc: '30 minutes of moderate exercise reduces risk of chronic disease by 35%.', color: '#22c55e' },
    { icon: '😴', title: 'Quality Sleep', desc: 'Adults need 7-9 hours of sleep. Poor sleep is linked to 20+ health conditions.', color: '#8b5cf6' },
    { icon: '🥗', title: 'Balanced Diet', desc: 'A diet rich in fruits and vegetables lowers heart disease risk significantly.', color: '#f97316' }
  ];

  // AI Health tip
  aiTip: string = '';
  loadingTip: boolean = false;

  // Symptom checker quick
  quickSymptom: string = '';
  quickResult: string = '';
  loadingQuick: boolean = false;

  // BMI calculator
  bmiWeight: number | null = null;
  bmiHeight: number | null = null;
  bmiResult: number | null = null;
  bmiCategory: string = '';
  bmiColor: string = '';

  constructor(
    private router: Router,
    private http: HttpClient,
    private api: ApiRestHelperService
  ) {}

  ngOnInit(): void {
    this.loadUserState();
    this.loadDailyTip();
  }

  loadUserState() {
    const storedName = localStorage.getItem('userName');
    const storedEmail = localStorage.getItem('userEmail');
    if (storedName || storedEmail) {
      this.isLoggedIn = true;
      this.username = storedName || storedEmail;
    } else {
      this.isLoggedIn = false;
      this.username = null;
    }
  }

  logout() {
    localStorage.removeItem('userName');
    localStorage.removeItem('userEmail');
    this.isLoggedIn = false;
    this.username = null;
    this.router.navigate(['/login']);
  }

  async loadDailyTip() {
    this.loadingTip = true;
    const today = new Date().toDateString();
    try {
      const response = await this.http
        .post<{ text: string }>(this.api.domain + 'diagnose', {
          prompt:
            'Give one concise, actionable daily health tip for today (' +
            today +
            '). Make it specific, evidence-based, and motivating. Keep it to 2-3 sentences max. No markdown, just plain text.'
        })
        .toPromise();
      this.aiTip = response?.text || '';
    } catch {
      this.aiTip = 'Start your day with a 10-minute walk in sunlight — it boosts vitamin D, improves mood, and jumpstarts your metabolism.';
    } finally {
      this.loadingTip = false;
    }
  }

  async quickSymptomCheck() {
    if (!this.quickSymptom.trim()) return;
    this.loadingQuick = true;
    this.quickResult = '';
    try {
      const response = await this.http
        .post<{ text: string }>(this.api.domain + 'diagnose', {
          prompt: `A patient has this symptom: "${this.quickSymptom}". Give a brief 2-3 sentence response covering: most likely cause, immediate self-care advice, and when to see a doctor. Keep it simple and practical. End with a disclaimer to consult a professional.`
        })
        .toPromise();
      this.quickResult =
        response?.text || 'Unable to process. Please try the full diagnosis tool.';
    } catch {
      this.quickResult = 'Unable to process right now. Please use the full AI Diagnosis tool for a detailed analysis.';
    } finally {
      this.loadingQuick = false;
    }
  }

  calculateBMI() {
    if (!this.bmiWeight || !this.bmiHeight || this.bmiHeight <= 0) return;
    const heightM = this.bmiHeight / 100;
    this.bmiResult = Math.round((this.bmiWeight / (heightM * heightM)) * 10) / 10;

    if (this.bmiResult < 18.5) {
      this.bmiCategory = 'Underweight';
      this.bmiColor = '#3b82f6';
    } else if (this.bmiResult < 25) {
      this.bmiCategory = 'Normal weight';
      this.bmiColor = '#22c55e';
    } else if (this.bmiResult < 30) {
      this.bmiCategory = 'Overweight';
      this.bmiColor = '#f97316';
    } else {
      this.bmiCategory = 'Obese';
      this.bmiColor = '#dc2626';
    }
  }

  get bmiBarWidth(): number {
    if (!this.bmiResult) return 0;
    return Math.min((this.bmiResult / 40) * 100, 100);
  }

  goToDiagnosis() {
    this.router.navigate(['/ai-disease-diagnosis']);
  }
}
