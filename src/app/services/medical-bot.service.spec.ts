import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';

import { MedicalBotService } from './medical-bot.service';
import { ApiRestHelperService } from './api-rest-helper.service';

describe('MedicalBotService', () => {
  let service: MedicalBotService;
  let httpMock: HttpTestingController;
  let api: ApiRestHelperService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [MedicalBotService, ApiRestHelperService]
    });
    service = TestBed.inject(MedicalBotService);
    httpMock = TestBed.inject(HttpTestingController);
    api = TestBed.inject(ApiRestHelperService);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should map API text field', (done) => {
    service.consult('hello', null).subscribe((text) => {
      expect(text).toContain('from API');
      done();
    });
    const req = httpMock.expectOne(api.domain + 'diagnose');
    expect(req.request.method).toBe('POST');
    req.flush({ text: 'from API' });
  });

  it('should return error guidance on HTTP error', (done) => {
    service.consult('headache', null).subscribe((text) => {
      expect(text.toLowerCase()).toContain('reach');
      done();
    });
    const req = httpMock.expectOne(api.domain + 'diagnose');
    req.error(new ProgressEvent('network'));
  });
});
