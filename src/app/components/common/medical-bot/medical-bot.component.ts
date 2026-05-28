import { Component, ElementRef, ViewChild } from '@angular/core';
import { MedicalBotService } from 'src/app/services/medical-bot.service';

interface ChatMessage {
  from: 'user' | 'bot';
  text: string;
  imageUrl?: string;
  loading?: boolean;
}

@Component({
  selector: 'app-medical-bot',
  templateUrl: './medical-bot.component.html',
  styleUrls: ['./medical-bot.component.css']
})
export class MedicalBotComponent {
  @ViewChild('chatMessages') chatMessagesEl!: ElementRef<HTMLElement>;
  @ViewChild('imageInput') imageInputEl!: ElementRef<HTMLInputElement>;

  isOpen = false;
  isLoading = false;
  userInput = '';
  pendingImageData: string | null = null;
  pendingImageName: string | null = null;
  messages: ChatMessage[] = [];

  constructor(private medicalBot: MedicalBotService) {}

  toggleChat() {
    this.isOpen = !this.isOpen;
  }

  clearHistory() {
    this.messages = [];
    // this.medicalBot.clearHistory();
  }

  onImageSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (!input.files?.length) return;
    const file = input.files[0];
    const reader = new FileReader();
    reader.onload = () => {
      this.pendingImageData = reader.result as string;
      this.pendingImageName = file.name;
    };
    reader.readAsDataURL(file);
  }

  removeAttachment() {
    this.pendingImageData = null;
    this.pendingImageName = null;
    if (this.imageInputEl) {
      this.imageInputEl.nativeElement.value = '';
    }
  }

  send() {
    const text = this.userInput.trim();
    if (!text && !this.pendingImageData) return;
    if (this.isLoading) return;

    const userMsg: ChatMessage = { from: 'user', text };
    if (this.pendingImageData) {
      userMsg.imageUrl = this.pendingImageData;
    }
    this.messages.push(userMsg);

    const imageForRequest = this.pendingImageData;
    this.userInput = '';
    this.removeAttachment();

    const botMsg: ChatMessage = { from: 'bot', text: '', loading: true };
    this.messages.push(botMsg);
    this.isLoading = true;
    this.scrollToBottom();

    this.medicalBot.consult(text, imageForRequest).subscribe({
      next: (reply) => {
        botMsg.text = reply;
        botMsg.loading = false;
        this.isLoading = false;
        this.scrollToBottom();
      },
      error: () => {
        botMsg.text = 'Something went wrong. Please try again in a moment.';
        botMsg.loading = false;
        this.isLoading = false;
        this.scrollToBottom();
      }
    });
  }

  private scrollToBottom() {
    setTimeout(() => {
      const el = this.chatMessagesEl?.nativeElement;
      if (el) el.scrollTop = el.scrollHeight;
    });
  }
}
