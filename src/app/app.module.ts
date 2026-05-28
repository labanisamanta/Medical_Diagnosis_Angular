import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { LoginComponent } from './components/login/login.component';
import { AiDiseaseDiagnosisComponent } from './components/ai-disease-diagnosis/ai-disease-diagnosis.component';
import { RegistrationComponent } from './components/registration/registration.component';
import { HomeComponent } from './components/home/home.component';
import { ToastComponent } from './components/common/toast/toast.component';
import { MedicalBotComponent } from './components/common/medical-bot/medical-bot.component';

@NgModule({
  declarations: [
    AppComponent,
    LoginComponent,
    AiDiseaseDiagnosisComponent,
    RegistrationComponent,
    HomeComponent,
    ToastComponent,
    MedicalBotComponent
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    FormsModule,
    HttpClientModule
  ],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule { }
