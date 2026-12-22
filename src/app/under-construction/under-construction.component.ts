import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { NavbarComponent } from '../navbar/navbar.component';
import { MobileNavbarComponent } from '../mobile-navbar/mobile-navbar.component';
import { FooterComponent } from '../footer/footer.component';
import { ThemeService } from '../services/theme.service';
import { HttpClientModule, HttpErrorResponse } from '@angular/common/http';
import { ApiService } from '../services/api.service';

@Component({
  selector: 'app-under-construction',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, NavbarComponent, MobileNavbarComponent],
  templateUrl: './under-construction.component.html',
  styleUrls: ['./under-construction.component.css']
})
export class UnderConstructionComponent {
  /** Imagen de fondo para la página completa */
  @Input() backgroundImage: string = '../assets/images/under-construction/hero-under-construction.jpg';

  /** Título principal mostrado en la página */
  @Input() title: string = 'Couple Clash llega pronto';

  /** Subtítulo opcional */
  @Input() subtitle: string = 'Cargando… 99%';

  /** Mensaje descriptivo */
  @Input() message: string = 'Couple Clash está muy cerca de su lanzamiento. Sin duda, estoy seguro de que te encantará y se convertirá en uno de tus juegos favoritos. Déjame tu email y entra en la primera oleada: actualizaciones, acceso anticipado, descuento especial en las primeras 48 horas del lanzamiento y sorpresas exclusivas.';

  /** Evento emitido con el email del usuario al pulsar "Notifícame" */
  @Output() notify = new EventEmitter<string>();

  /** Modelo para el input del correo */
  email = '';

  // Estado UI
  isDarkMode = false;

  submitSuccess = false;
  submitSuccessMessage = '';
  submitError = false;
  submitErrorMessage = '';
  isSubmitting = false;

  constructor(private theme: ThemeService, private apiService: ApiService) {
    // Inicializa el tema según preferencia guardada
    this.isDarkMode = this.theme.isDark();
  }

  // Cambia el tema y actualiza estado
  toggleTheme() {
    this.isDarkMode = this.theme.toggle();
  }

  onNotify(subscribeForm: NgForm) {
    if (!subscribeForm) {
      return;
    }

    if (subscribeForm.invalid) {
      subscribeForm.form.markAllAsTouched();
      return;
    }

    this.submitSuccess = false;
    this.submitSuccessMessage = '';
    this.submitError = false;
    this.submitErrorMessage = '';
    this.isSubmitting = true;

    const trimmedEmail = this.email.trim();

    this.apiService.subscribeToNewsletter({ email: trimmedEmail, tag: 'couple_clash_waitlist' }).subscribe({
      next: (res) => {
        this.isSubmitting = false;

        if (res.status === 'success') {
          this.submitSuccess = true;
          this.submitSuccessMessage = 'Te avisaremos cuando el sitio este listo.';
          this.notify.emit(trimmedEmail);
          subscribeForm.resetForm({ email: '' });
          this.email = '';
        } else {
          this.submitError = true;
          this.submitErrorMessage = res.message || 'Respuesta inesperada del servidor.';
        }
      },
      error: (err: HttpErrorResponse) => {
        this.isSubmitting = false;
        this.submitSuccess = false;
        this.submitError = true;
        this.submitErrorMessage = err.error?.message || 'No se pudo conectar con el servidor. Intentalo de nuevo.';
      }
    });
  }

}

