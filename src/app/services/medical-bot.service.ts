import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError, map, take } from 'rxjs/operators';
import { ApiRestHelperService } from './api-rest-helper.service';

export interface MedicalBotApiResponse {
  success?: boolean;
  message?: string;
  data?: {
    analysis?: string;
    role?: string;
    content?: Array<{ type: string; text: string }>;
  };
}

const SYSTEM_INSTRUCTION = `You are a compassionate and knowledgeable medical AI assistant. Your role is to:
1. Provide clear, empathetic responses about health symptoms and conditions
2. Offer practical self-care advice for non-emergency situations
3. Always recommend professional consultation for serious concerns
4. If shown medical images, describe what you observe and suggest next steps
5. Be concise but thorough. Use plain language, avoid jargon.
6. ALWAYS end responses involving serious symptoms with a recommendation to seek professional care.
7. For emergencies (chest pain, difficulty breathing, stroke symptoms), immediately advise calling emergency services.

You are NOT a replacement for professional medical advice. Be helpful but responsible.`;

@Injectable({
  providedIn: 'root'
})
export class MedicalBotService {
  constructor(
    private http: HttpClient,
    private api: ApiRestHelperService
  ) {}

  consult(message: string, imageBase64: string | null): Observable<string> {
    // Build the content array — text first, then image if present
    const userContent: any[] = [];
    if (message?.trim()) {
      userContent.push({ type: 'text', text: message.trim() });
    }
    if (imageBase64) {
      userContent.push({ type: 'image_url', image_url: { url: imageBase64 } });
    }

    // Match the shape the backend's geminiChatController expects
    const body = {
      systemInstruction: SYSTEM_INSTRUCTION,
      messages: [{ role: 'user', content: userContent }]
    };

    // BUG FIX 1: correct endpoint is 'diagnose', not 'bot'
    return this.http.post<MedicalBotApiResponse>(this.api.domain + 'diagnose', body).pipe(
      take(1),
      map(res => {
        const text = this.normalizeResponse(res);
        return text || this.buildLocalResponse(message, !!imageBase64);
      }),
      catchError(() => of(this.buildLocalResponse(message, !!imageBase64)))
    );
  }

  // BUG FIX 2: now reads res.data.analysis and res.data.content[0].text
  private normalizeResponse(res: MedicalBotApiResponse | string): string {
    if (typeof res === 'string') return res.trim();
    if (!res) return '';
    // Primary: data.analysis (from legacy medicalBotController path)
    if (res.data?.analysis) return res.data.analysis.trim();
    // Secondary: data.content[0].text (from geminiChatController path)
    if (res.data?.content?.length) {
      const t = res.data.content[0]?.text;
      if (t) return t.trim();
    }
    return '';
  }

  private buildLocalResponse(text: string, hasImage: boolean): string {
    const disclaimer =
      '\n\nThis is general information only, not a medical diagnosis. For emergencies, call your local emergency number. See a qualified clinician for personal advice.';
    const lower = (text || '').toLowerCase().trim();
    let body = '';

    if (hasImage && !lower) {
      body = 'I received your image. Please add a short description — what you see, when it started, and any other symptoms — so I can give you more useful guidance.';
    } else if (hasImage) {
      body = `I can see you've shared an image along with your description. Any visible finding should be evaluated in person or via telehealth by a professional who can examine you properly.`;
    }

    if (!body && (lower.includes('headache') || lower.includes('migraine'))) {
      body = 'For headaches: rest in a quiet dim room, stay hydrated, and note if pain is sudden and severe or comes with fever, stiff neck, confusion, or vision changes — those need urgent care.';
    } else if (!body && (lower.includes('fever') || lower.includes('temperature') || lower.includes('chills'))) {
      body = 'For fever: drink plenty of fluids and rest. Seek urgent care for trouble breathing, severe pain, confusion, stiff neck, or if an infant has a fever.';
    } else if (!body && (lower.includes('cough') || lower.includes('cold') || lower.includes('sore throat'))) {
      body = 'Respiratory symptoms often need rest and fluids. See a doctor if breathing becomes difficult, fever is high and persistent, or symptoms worsen over several days.';
    } else if (!body && (lower.includes('nausea') || lower.includes('vomit') || lower.includes('stomach'))) {
      body = 'For nausea or stomach upset: small sips of water, bland foods when tolerated. Seek urgent help for severe pain, blood in vomit, or signs of dehydration.';
    } else if (!body && (lower.includes('chest') || lower.includes('heart'))) {
      body = 'Chest discomfort can be serious. If you have crushing pain, pain spreading to arm or jaw, severe shortness of breath, or fainting — call emergency services immediately.';
    } else if (!body && (lower.includes('rash') || lower.includes('itch') || lower.includes('skin'))) {
      body = 'Skin changes vary widely. Note when it started, whether it spreads, and any fever. A clinician usually needs to see rashes in person.';
    }

    if (!body) {
      body = 'Please share more detail — your symptoms, when they started, severity, age, and any relevant medical history — and I can give more tailored general information.';
    }

    return body + disclaimer;
  }
}