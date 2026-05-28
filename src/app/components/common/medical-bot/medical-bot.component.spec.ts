import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { of } from 'rxjs';

import { MedicalBotComponent } from './medical-bot.component';
import { MedicalBotService } from 'src/app/services/medical-bot.service';

describe('MedicalBotComponent', () => {
  let component: MedicalBotComponent;
  let fixture: ComponentFixture<MedicalBotComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [MedicalBotComponent],
      imports: [FormsModule],
      providers: [
        {
          provide: MedicalBotService,
          useValue: { consult: () => of('Test reply') }
        }
      ]
    });
    fixture = TestBed.createComponent(MedicalBotComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
