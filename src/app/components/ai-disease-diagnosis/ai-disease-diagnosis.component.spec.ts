import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AiDiseaseDiagnosisComponent } from './ai-disease-diagnosis.component';

describe('AiDiseaseDiagnosisComponent', () => {
  let component: AiDiseaseDiagnosisComponent;
  let fixture: ComponentFixture<AiDiseaseDiagnosisComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [AiDiseaseDiagnosisComponent]
    });
    fixture = TestBed.createComponent(AiDiseaseDiagnosisComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
