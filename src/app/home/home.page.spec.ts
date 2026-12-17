import { ComponentFixture, TestBed } from '@angular/core/testing';

import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideIonicAngular } from '@ionic/angular/standalone';
import { environment } from '../../environments/environment';
import { HomePage } from './home.page';

describe('HomePage', () => {
  let component: HomePage;
  let fixture: ComponentFixture<HomePage>;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [provideIonicAngular(), provideHttpClient(), provideHttpClientTesting()],
    });
    fixture = TestBed.createComponent(HomePage);
    component = fixture.componentInstance;
    const http = TestBed.inject(HttpTestingController);
    http.expectOne(environment.serviceUrl + '/check-updates?versionFile=v1').flush({version: '1.0'});
    http.verify();
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
