import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <main>
      <header>
        <svg width="32" height="32" viewBox="0 0 24 24" fill="currentColor">
          <path d="M4 16c0 .88.39 1.67 1 2.22V20c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h8v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1.78c.61-.55 1-1.34 1-2.22V6c0-3.5-3.58-4-8-4s-8 .5-8 4v10zm3.5 1c-.83 0-1.5-.67-1.5-1.5S6.67 14 7.5 14s1.5.67 1.5 1.5S8.33 17 7.5 17zm9 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zm1.5-6H6V6h12v5z"/>
        </svg>
        <h1>Sistema de Paradas de Bus</h1>
      </header>
      <nav class="menu">
        <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">Ver paradas</a>
        <a routerLink="/lineas" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">Lineas</a>
        <a routerLink="/lineas/nueva" routerLinkActive="active">Crear linea</a>
      </nav>
      <section class="content">
        <router-outlet />
      </section>
    </main>
  `,
  styles: [`
    main {
      max-width: 1200px;
      margin: 0 auto;
      padding: 20px;
      background: #f5f5f5;
      min-height: 100vh;
    }
    header {
      text-align: center;
      margin-bottom: 30px;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 12px;
    }
    header svg {
      color: #667eea;
    }
    header h1 {
      color: #333;
      font-size: 32px;
      margin: 0;
    }
    .menu {
      display: flex;
      gap: 12px;
      justify-content: center;
      margin-bottom: 18px;
      flex-wrap: wrap;
    }
    .menu a {
      text-decoration: none;
      color: #0f172a;
      background: #e2e8f0;
      border-radius: 999px;
      padding: 8px 14px;
      font-weight: 700;
    }
    .menu a.active {
      background: #0369a1;
      color: #fff;
    }
  `],
})
export class App {}
