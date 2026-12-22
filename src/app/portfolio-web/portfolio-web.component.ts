import { Component, OnInit, OnDestroy, AfterViewInit } from '@angular/core';
import { RouterModule, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { NavbarComponent } from '../navbar/navbar.component';
import { MobileNavbarComponent } from '../mobile-navbar/mobile-navbar.component';
import { HeroComponent } from '../hero/hero.component';
import { FooterComponent } from '../footer/footer.component';
import { ScrollToTopComponent } from '../scroll-to-top/scroll-to-top.component';
import { ThemeService } from '../services/theme.service';
import { prefersReducedMotion } from '../utils/motion.utils';

gsap.registerPlugin(ScrollTrigger);

@Component({
  selector: 'app-portfolio-web',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    NavbarComponent,
    MobileNavbarComponent,
    HeroComponent,
    FooterComponent,
    ScrollToTopComponent
  ],
  templateUrl: './portfolio-web.component.html',
  styleUrls: ['./portfolio-web.component.css']
})
export class PortfolioWebComponent implements OnInit, OnDestroy, AfterViewInit {
  isDarkMode = false;

  // Estado para la sección "Metodología"
  activeStep = 0;

  // Datos limpios para el diseño moderno
  webSteps = [
    {
      title: 'Planificación',
      text: 'Definimos los cimientos. Analizo tus objetivos y estructuro el contenido, creando los primeros esquemas (wireframes) para tener el mapa claro antes de escribir una sola línea de código.',
      image: 'assets/images/web/planificacion_web.jpg'
    },
    {
      title: 'Diseño UI/UX',
      text: 'Vestimos la estrategia. Diseño la identidad visual eligiendo colores y tipografías que respiren tu marca, buscando siempre el equilibrio perfecto entre que sea bonita y fácil de usar.',
      image: 'assets/images/web/diseño_web.jpg'
    },
    {
      title: 'Desarrollo',
      text: 'Aquí ocurre la magia. Convierto el diseño estático en una web funcional, rápida y adaptable a todos los dispositivos, usando tecnología moderna para que todo fluya como la seda.',
      image: 'assets/images/web/desarrollo_web.jpg'
    },
    {
      title: 'Lanzamiento',
      text: '¡Despegamos! Realizo pruebas exhaustivas, optimizo el rendimiento y configuro el servidor. Una vez todo está pulido, publicamos tu web para que el mundo la vea.',
      image: 'assets/images/web/lanzamiento_web.jpg'
    }
  ];

  webProjects = [
    {
      title: 'Mr. Yugen Portfolio',
      summary: 'Web personal diseñada y desarrollada desde cero. SPA con Angular 17, Tailwind CSS y animaciones GSAP. Cuenta con modo oscuro, diseño totalmente responsive y una arquitectura de componentes reutilizables.',
      slug: 'mr-yugen',
      images: [
        'assets/images/web/mryugen_web.jpg',
        'assets/images/web/mryugen_web2.jpg',
        'assets/images/web/mryugen_web3.jpg'
      ]
    },
  ];

  // Control de Hover en Proyectos
  currentImageIndexes: number[] = [];
  private hoverIntervals: any[] = [];

  // Mobile Logic
  isMobile = false;
  private touchStartX = 0;
  private touchStartY = 0;
  private touchEndX = 0;
  private touchEndY = 0;
  private isDragging = false;

  constructor(private theme: ThemeService, private router: Router) {
    this.isDarkMode = this.theme.isDark();
  }

  ngOnInit() {
    this.currentImageIndexes = this.webProjects.map(() => 0);
    this.checkMobile();
    window.addEventListener('resize', () => this.checkMobile());
  }

  checkMobile() {
    this.isMobile = window.innerWidth < 1024;
  }

  ngAfterViewInit() {
    if (this.isMobile) {
      this.startAutoPlay();
    }

    if (prefersReducedMotion()) return;

    // Animaciones de entrada
    gsap.utils.toArray<HTMLElement>('.reveal-section').forEach(section => {
      gsap.from(section, {
        opacity: 0,
        y: 50,
        duration: 1,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: section,
          start: 'top 85%'
        }
      });
    });

    // Stagger para las tarjetas
    ScrollTrigger.batch('.reveal-card', {
      onEnter: batch => gsap.from(batch, {
        opacity: 0,
        y: 60,
        stagger: 0.1,
        duration: 0.8,
        ease: 'power2.out'
      }),
      start: 'top 90%'
    });
  }

  ngOnDestroy() {
    this.stopAllHovers();
    ScrollTrigger.getAll().forEach(t => t.kill());
  }

  toggleTheme() { this.isDarkMode = this.theme.toggle(); }

  // Lógica Grid Asimétrico
  isFeatured(index: number): boolean {
    return index % 3 === 0; // El primero (0) siempre será destacado (grande)
  }

  // Lógica Hover
  startProjectHover(index: number) {
    if (this.isMobile) return;
    this.stopProjectHover(index);
    this.hoverIntervals[index] = setInterval(() => {
      this.nextImage(index);
    }, 900);
  }

  stopProjectHover(index: number) {
    if (this.hoverIntervals[index]) {
      clearInterval(this.hoverIntervals[index]);
      this.hoverIntervals[index] = null;
    }
  }

  // Mobile AutoPlay
  startAutoPlay() {
    this.stopAllHovers();
    this.webProjects.forEach((_, index) => {
      setTimeout(() => {
        this.hoverIntervals[index] = setInterval(() => {
          this.nextImage(index);
        }, 8000);
      }, index * 500);
    });
  }

  nextImage(index: number) {
    this.currentImageIndexes[index] =
      (this.currentImageIndexes[index] + 1) % this.webProjects[index].images.length;
  }

  prevImage(index: number) {
    const len = this.webProjects[index].images.length;
    this.currentImageIndexes[index] =
      (this.currentImageIndexes[index] - 1 + len) % len;
  }

  private stopAllHovers() {
    this.hoverIntervals.forEach(interval => {
      if (interval) clearInterval(interval);
    });
  }

  // Touch Logic
  onTouchStart(e: TouchEvent) {
    this.touchStartX = e.changedTouches[0].screenX;
    this.touchStartY = e.changedTouches[0].screenY;
    this.isDragging = false;
  }

  onTouchEnd(e: TouchEvent, index: number) {
    this.touchEndX = e.changedTouches[0].screenX;
    this.touchEndY = e.changedTouches[0].screenY;
    this.handleSwipe(index);
  }

  handleSwipe(index: number) {
    const threshold = 50;
    const moveThreshold = 10;

    const diffX = this.touchStartX - this.touchEndX;
    const diffY = this.touchStartY - this.touchEndY;

    if (Math.abs(diffX) > moveThreshold || Math.abs(diffY) > moveThreshold) {
      this.isDragging = true;
    }

    if (Math.abs(diffX) > threshold) {
      if (diffX > 0) {
        this.nextImage(index);
      } else {
        this.prevImage(index);
      }
    }
    // Removed direct navigation else block
  }

  navigateToProject(link: string) {
    if (this.isDragging) return;
    this.router.navigate([link]);
  }
}