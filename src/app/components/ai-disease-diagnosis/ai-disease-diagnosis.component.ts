import { Component } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ApiRestHelperService } from 'src/app/services/api-rest-helper.service';

interface DiagnosisResult {
  conditions: Array<{
    name: string;
    probability: 'High' | 'Moderate' | 'Low';
    description: string;
    urgency: 'Emergency' | 'Urgent' | 'Soon' | 'Routine';
  }>;
  recommendations: string[];
  redFlags: string[];
  disclaimer: string;
  summary: string;
}

@Component({
  selector: 'app-ai-disease-diagnosis',
  templateUrl: './ai-disease-diagnosis.component.html',
  styleUrls: ['./ai-disease-diagnosis.component.css']
})
export class AiDiseaseDiagnosisComponent {
  age: string = '';
  gender: string = '';
  symptoms: string = '';
  history: string = '';
  vitalsBP: string = '';
  vitalsTemp: string = '';
  vitalsPulse: string = '';

  isLoading = false;
  result: DiagnosisResult | null = null;
  errorMsg: string = '';
  activeTab: 'form' | 'result' = 'form';

  constructor(
    private http: HttpClient,
    private api: ApiRestHelperService
  ) {}

  getProbabilityClass(prob: string): string {
    if (prob === 'High') return 'prob-high';
    if (prob === 'Moderate') return 'prob-moderate';
    return 'prob-low';
  }

  getUrgencyClass(urgency: string): string {
    if (urgency === 'Emergency') return 'urgency-emergency';
    if (urgency === 'Urgent') return 'urgency-urgent';
    if (urgency === 'Soon') return 'urgency-soon';
    return 'urgency-routine';
  }

  reset() {
    this.result = null;
    this.errorMsg = '';
    this.activeTab = 'form';
  }

  async analyze() {
    if (!this.symptoms.trim()) {
      this.errorMsg = 'Please describe your symptoms before analyzing.';
      return;
    }

    this.isLoading = true;
    this.errorMsg = '';
    this.result = null;

    const vitalsText = [
      this.vitalsBP ? 'Blood Pressure: ' + this.vitalsBP : '',
      this.vitalsTemp ? 'Temperature: ' + this.vitalsTemp + 'F' : '',
      this.vitalsPulse ? 'Pulse: ' + this.vitalsPulse + ' bpm' : ''
    ].filter(Boolean).join(', ');

    const prompt = `You are a medical AI assistant. Analyze these patient details and provide a structured preliminary differential diagnosis.

Patient Info:
- Age: ${this.age || 'Not specified'}
- Gender: ${this.gender || 'Not specified'}
- Symptoms: ${this.symptoms}
- Medical History: ${this.history || 'None provided'}
- Vitals: ${vitalsText || 'Not provided'}

Respond ONLY with a valid JSON object (no markdown, no extra text) in this exact structure:
{
  "summary": "Brief 1-2 sentence overall clinical impression",
  "conditions": [
    {
      "name": "Condition name",
      "probability": "High|Moderate|Low",
      "description": "Brief explanation why this fits",
      "urgency": "Emergency|Urgent|Soon|Routine"
    }
  ],
  "recommendations": ["Action item 1", "Action item 2"],
  "redFlags": ["Warning sign to watch for"],
  "disclaimer": "This is AI-generated information only, not a substitute for professional medical advice."
}

List 3-5 conditions. Order by probability. Be medically accurate but approachable.`;

    try {
      const response = await this.http
        .post<{ text: string }>(this.api.domain + 'diagnose', { prompt })
        .toPromise();

      const rawText = response?.text || '';
      const cleaned = rawText.replace(/```json|```/g, '').trim();
      this.result = JSON.parse(cleaned);
      this.activeTab = 'result';
    } catch (err) {
      this.errorMsg = 'Analysis failed. Please check your connection and try again.';
    } finally {
      this.isLoading = false;
    }
  }
}
