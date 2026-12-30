import { Component, OnInit, AfterViewInit, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { NavbarComponent } from '../navbar/navbar.component';
import { MobileNavbarComponent } from '../mobile-navbar/mobile-navbar.component';
import { FooterComponent } from '../footer/footer.component';
import { ScrollToTopComponent } from '../scroll-to-top/scroll-to-top.component';
import { BlogService, BlogPost } from '../services/blog.service';
import { ThemeService } from '../services/theme.service';
import { FormsModule, NgForm } from '@angular/forms';
import { gsap } from 'gsap';
import { prefersReducedMotion } from '../utils/motion.utils';
import { HttpClientModule } from '@angular/common/http';
import { ApiService } from '../services/api.service';

@Component({
  selector: 'app-blog-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, NavbarComponent, MobileNavbarComponent, FooterComponent, ScrollToTopComponent, FormsModule, HttpClientModule],
  templateUrl: './blog-detail.component.html',
  styleUrls: ['./blog-detail.component.scss']
})
export class BlogDetailComponent implements OnInit {
  post?: BlogPost;
  relatedPosts: BlogPost[] = [];

  currentUrl = '';
  isDarkMode = false;
  readingProgress = 0; // % de lectura

  // Newsletter
  email = '';
  submitting = false;
  submitted = false;
  errorMessage = '';
  successMessage = '';
  readonly emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  constructor(
    private route: ActivatedRoute,
    private blogService: BlogService,
    private theme: ThemeService,
    private apiService: ApiService
  ) {
    this.isDarkMode = this.theme.isDark();
  }

  toggleTheme() {
    this.isDarkMode = this.theme.toggle();
  }

  ngOnInit(): void {
    // Suscribirse a cambios de parámetros para recargar si pinchan en "Relacionados"
    this.route.paramMap.subscribe(params => {
      const slug = params.get('slug');
      if (slug) {
        this.post = this.blogService.getPostBySlug(slug);
        if (this.post) {
          this.relatedPosts = this.blogService.getRelatedPosts(this.post.slug, this.post.category);
        }
        this.submitted = false;
        this.errorMessage = '';
        this.successMessage = '';
        window.scrollTo(0, 0); // Scroll arriba al cambiar
      }
    });

    if (typeof window !== 'undefined') {
      this.currentUrl = window.location.href;
    }
  }

  @HostListener('window:scroll', [])
  onWindowScroll() {
    const totalHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    this.readingProgress = (window.scrollY / totalHeight) * 100;
  }

  onSubscribe(form: NgForm) {
    if (this.submitting) return;
    this.submitted = true;
    this.successMessage = '';
    this.errorMessage = '';

    const email = this.email?.trim() || '';
    if (!email) {
      form.controls['email']?.setErrors({ required: true });
    }

    if (form.invalid) {
      form.control.markAllAsTouched();
      return;
    }

    this.submitting = true;

    this.apiService.subscribeToNewsletter({ email, tag: 'blog' }).subscribe({
      next: (res) => {
        if (res.status === 'success') {
          this.successMessage = "¡Gracias! Te has unido al club.";
          form.resetForm({ email: '' });
          this.submitted = false;
        } else {
          this.errorMessage = res.message || 'Error inesperado.';
        }
        this.submitting = false;
      },
      error: (err) => {
        console.error(err);
        this.errorMessage = err.error?.message || 'Error del servidor.';
        this.submitting = false;
      }
    });
  }

  clearFeedback() {
    if (!this.submitting) {
      this.successMessage = '';
      this.errorMessage = '';
    }
  }

  ngAfterViewInit() {
    if (prefersReducedMotion()) {
      return;
    }

    gsap.from('.post-content', { opacity: 0, y: 20, duration: 0.6 });
  }
}
