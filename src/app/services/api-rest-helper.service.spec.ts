import { TestBed } from '@angular/core/testing';

import { ApiRestHelperService } from './api-rest-helper.service';

describe('ApiRestHelperService', () => {
  let service: ApiRestHelperService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ApiRestHelperService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
