import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { HttpClientModule, HttpErrorResponse } from '@angular/common/http';
import { ApiService } from '../services/api.service';

import { NavbarComponent } from '../navbar/navbar.component';
import { MobileNavbarComponent } from '../mobile-navbar/mobile-navbar.component';
import { FooterComponent } from '../footer/footer.component';
import { ScrollToTopComponent } from '../scroll-to-top/scroll-to-top.component';
import { ThemeService } from '../services/theme.service';

@Component({
  selector: 'app-newsletter',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    NavbarComponent,
    MobileNavbarComponent,
    FooterComponent,
    ScrollToTopComponent
  ],
  templateUrl: './newsletter.component.html',
  styleUrls: ['./newsletter.component.css']
})
export class NewsletterComponent {
  isDarkMode = false;

  name = '';
  email = '';
  privacyAccepted = false;

  submitting = false;
  successMessage = '';
  errorMessage = '';

  constructor(private theme: ThemeService, private apiService: ApiService) {
    this.isDarkMode = this.theme.isDark();
  }

  toggleTheme() { this.isDarkMode = this.theme.toggle(); }

  onSubmit(form: NgForm) {
    this.clearFeedback();

    if (form.invalid || !this.privacyAccepted) {
      this.errorMessage = 'Revisa los campos y acepta la política de privacidad.';
      return;
    }

    const payload = {
      name: this.name.trim(),
      email: this.email.trim(),
      tag: 'general'
    };

    this.submitting = true;

    this.apiService.subscribeToNewsletter(payload).subscribe({
      next: (res) => {
        this.submitting = false;
        if (res.status === 'success') {
          this.successMessage = '¡Gracias! Te he apuntado a la newsletter.';
          form.resetForm({ name: '', email: '', privacyAccepted: false });
        } else {
          this.errorMessage = res.message || 'Respuesta inesperada del servidor.';
        }
      },
      error: (err: HttpErrorResponse) => {
        this.submitting = false;
        this.errorMessage = err.error?.message || 'No se pudo completar la suscripción. Inténtalo de nuevo.';
        console.error('newsletter-subscribe error', err);
      }
    });
  }

  clearFeedback() {
    if (!this.submitting) {
      this.successMessage = '';
      this.errorMessage = '';
    }
  }
}