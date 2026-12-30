import { Component, AfterViewInit, ViewChild, QueryList, ElementRef, ViewChildren, OnDestroy, OnInit } from '@angular/core';

import { CommonModule } from '@angular/common';

import { RouterModule, Router } from '@angular/router';

import { NavbarComponent } from '../navbar/navbar.component';
import { MobileNavbarComponent } from '../mobile-navbar/mobile-navbar.component';
import { HeroComponent } from '../hero/hero.component';
import { FooterComponent } from '../footer/footer.component';
import { ScrollToTopComponent } from '../scroll-to-top/scroll-to-top.component';
import { FormsModule, NgForm } from '@angular/forms';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { gsap } from 'gsap';
import { prefersReducedMotion } from '../utils/motion.utils';

import { ThemeService } from '../services/theme.service';
import { BlogService, BlogPost } from '../services/blog.service';
import { ApiService } from '../services/api.service';
import { HttpClientModule } from '@angular/common/http';
gsap.registerPlugin(ScrollTrigger);

interface PortfolioItem {
  id: 'branding' | 'illustration' | 'web' | 'couple';
  title: string;
  description: string;
  link: string;
  images: string[];
  currentIndex: number;
}

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    CommonModule, RouterModule, FormsModule, HttpClientModule,
    NavbarComponent, MobileNavbarComponent, HeroComponent, FooterComponent, ScrollToTopComponent
  ],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent implements OnInit, AfterViewInit, OnDestroy {
  isDarkMode = false;
  latestPosts: BlogPost[] = [];

  // Portfolio Data
  portfolioItems: PortfolioItem[] = [
    {
      id: 'branding',
      title: 'Branding',
      description: 'Identidades visuales con alma y estrategia.',
      link: '/portfolio/branding',
      images: ['assets/images/selu_mockup2.jpg', 'assets/images/portfolio_branding.png', 'assets/images/portfolio_branding3.png'], // Asegúrate que existan
      currentIndex: 0
    },
    {
      id: 'illustration',
      title: 'Ilustración',
      description: 'Arte digital para contar historias únicas.',
      link: '/portfolio/illustration',
      images: ['assets/images/IlustracionesPorfolio.png', 'assets/images/IlustracionesPorfolio2.png', 'assets/images/IlustracionesPorfolio3.png'],
      currentIndex: 0
    },
    {
      id: 'web',
      title: 'Web Dev',
      description: 'Sitios web rápidos, modernos y escalables.',
      link: '/portfolio/web',
      images: ['assets/images/portfolio_web.jpg', 'assets/images/portfolio_web2.jpg', 'assets/images/portfolio_web3.jpg'],
      currentIndex: 0
    }
  ];

  // Hover Control
  private hoverIntervals: any[] = [];

  // Contact Form
  contactName = '';
  contactEmail = '';
  contactMessage = '';
  submitting = false;
  submitted = false;
  success = '';
  error = '';
  readonly emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  // Mobile Logic
  isMobile = false;
  private touchStartX = 0;
  private touchStartY = 0;
  private touchEndX = 0;
  private touchEndY = 0;
  private isDragging = false;

  constructor(
    private themeService: ThemeService,
    private blogService: BlogService,
    private apiService: ApiService,
    private router: Router
  ) {
    this.isDarkMode = this.themeService.isDark();
    this.latestPosts = this.blogService.getPosts().slice(0, 3);
  }

  ngOnInit() {
    this.checkMobile();
    window.addEventListener('resize', () => this.checkMobile());
  }

  checkMobile() {
    this.isMobile = window.innerWidth < 1024; // Tablet/Mobile threshold
  }

  toggleTheme() {
    this.isDarkMode = this.themeService.toggle();
  }

  ngAfterViewInit() {
    if (this.isMobile) {
      this.startAutoPlay();
    }

    if (prefersReducedMotion()) return;
    this.initAnimations();
  }

  initAnimations() {
    // 1. Reveal Sections (Fade Up suave)
    gsap.utils.toArray<HTMLElement>('.reveal-section').forEach(section => {
      gsap.from(section, {
        scrollTrigger: {
          trigger: section,
          start: 'top 85%',
        },
        opacity: 0,
        y: 60,
        duration: 1,
        ease: 'power3.out'
      });
    });

    // 2. Stagger para Skills (Efecto cascada)
    ScrollTrigger.batch('.skill-card', {
      onEnter: batch => gsap.fromTo(batch,
        { opacity: 0, y: 30, scale: 0.9 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          stagger: 0.1,
          duration: 0.6,
          ease: 'back.out(1.7)',
          overwrite: true
        }
      ),
      start: 'top 90%'
    });
  }

  // --- LOGICA PORTFOLIO ---

  // Desktop Hover
  startPortfolioHover(index: number) {
    if (this.isMobile) return; // Disable hover logic on mobile
    this.stopPortfolioHover(index);
    this.hoverIntervals[index] = setInterval(() => {
      this.nextImage(index);
    }, 1000);
  }

  stopPortfolioHover(index: number) {
    if (this.hoverIntervals[index]) {
      clearInterval(this.hoverIntervals[index]);
      this.hoverIntervals[index] = null;
    }
  }

  // Mobile AutoPlay
  startAutoPlay() {
    // Reset any existing intervals first
    this.hoverIntervals.forEach(i => clearInterval(i));

    this.portfolioItems.forEach((_, index) => {
      // Different interval for each to look more organic? Or same?
      // Random start delay to avoid all changing at once
      setTimeout(() => {
        this.hoverIntervals[index] = setInterval(() => {
          this.nextImage(index);
        }, 10000); // 10 seconds
      }, index * 500);
    });
  }

  nextImage(index: number) {
    this.portfolioItems[index].currentIndex =
      (this.portfolioItems[index].currentIndex + 1) % this.portfolioItems[index].images.length;
  }

  prevImage(index: number) {
    const len = this.portfolioItems[index].images.length;
    this.portfolioItems[index].currentIndex =
      (this.portfolioItems[index].currentIndex - 1 + len) % len;
  }

  // Touch / Swipe Logic
  onTouchStart(e: TouchEvent) {
    this.touchStartX = e.changedTouches[0].screenX;
    this.touchStartY = e.changedTouches[0].screenY;
    this.isDragging = false; // Reset drag state
  }

  onTouchEnd(e: TouchEvent, index: number) {
    this.touchEndX = e.changedTouches[0].screenX;
    this.touchEndY = e.changedTouches[0].screenY;
    this.handleSwipe(index);
  }

  handleSwipe(index: number) {
    const threshold = 50; // min distance for carousel swipe
    const moveThreshold = 10; // min distance to consider it a scroll/drag

    const diffX = this.touchStartX - this.touchEndX;
    const diffY = this.touchStartY - this.touchEndY;

    // Check if it was a significant movement (scroll or swipe)
    if (Math.abs(diffX) > moveThreshold || Math.abs(diffY) > moveThreshold) {
      this.isDragging = true;
    }

    // Carousel Logic (Vertical swipe ignored for carousel change)
    if (Math.abs(diffX) > threshold) {
      if (diffX > 0) {
        // Swipe Left -> Next
        this.nextImage(index);
      } else {
        // Swipe Right -> Prev
        this.prevImage(index);
      }
    }
    // Note: We removed the 'else navigate' logic from here. 
    // Navigation now happens in (click) event, guarded by isDragging.
  }

  navigateToProject(link: string) {
    if (this.isDragging) return; // Prevent navigation if it was a scroll/drag
    this.router.navigate([link]);
  }

  ngOnDestroy() {
    this.hoverIntervals.forEach(i => clearInterval(i));
    ScrollTrigger.getAll().forEach(t => t.kill());
  }

  onSubmit(form: NgForm) {
    if (this.submitting) return;
    this.submitted = true;
    this.success = '';
    this.error = '';

    if (!this.contactName?.trim()) {
      form.controls['name']?.setErrors({ required: true });
    }
    if (!this.contactMessage?.trim()) {
      form.controls['message']?.setErrors({ required: true });
    }

    if (form.invalid) {
      form.control.markAllAsTouched();
      this.error = 'Revisa los campos marcados en rojo antes de enviar.';
      return;
    }

    this.submitting = true;

    const data = {
      name: this.contactName.trim(),
      email: this.contactEmail.trim(),
      message: this.contactMessage.trim()
    };

    this.apiService.sendContactForm(data).subscribe({
      next: (res) => {
        if (res.status === 'success') {
          this.success = '¡Gracias! Te responderé muy pronto.';
          form.resetForm({ name: '', email: '', message: '' });
          this.submitted = false;
        } else {
          this.error = res.message || 'Error inesperado.';
        }
        this.submitting = false;
      },
      error: (err) => {
        console.error('API Error:', err);
        this.error = err.error?.message || 'Error del servidor. Inténtalo más tarde.';
        this.submitting = false;
      }
    });
  }

  clearFeedback() {
    if (!this.submitting) {
      this.success = '';
      this.error = '';
    }
  }
}
