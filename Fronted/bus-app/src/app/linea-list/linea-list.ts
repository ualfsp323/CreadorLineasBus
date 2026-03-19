import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BusService } from '../bus.service';
import { LineaResumen } from '../linea';

@Component({
  selector: 'app-linea-list',
  imports: [RouterLink],
  template: `
    <section class="panel">
      <div class="header">
        <h2>Lineas</h2>
        <a routerLink="/lineas/nueva" class="cta">Nueva linea</a>
      </div>

      @if (error()) {
        <p class="error">{{ error() }}</p>
      }

      <div class="grid">
        @for (linea of lineas(); track linea.id) {
          <a class="card" [routerLink]="'/lineas/' + linea.id">
            <span class="numero">Linea {{ linea.numero }}</span>
            <h3>{{ linea.nombre }}</h3>
          </a>
        } @empty {
          <p class="empty">No hay lineas creadas todavia.</p>
        }
      </div>
    </section>
  `,
  styles: [`
    .panel {
      background: #fff;
      border-radius: 14px;
      padding: 22px;
      box-shadow: 0 12px 30px rgba(15, 23, 42, 0.08);
      max-width: 900px;
      margin: 0 auto;
    }
    .header {
      display: flex;
      justify-content: space-between;
      gap: 10px;
      align-items: center;
      margin-bottom: 16px;
    }
    h2 {
      margin: 0;
      color: #0f172a;
    }
    .cta {
      text-decoration: none;
      background: #0284c7;
      color: #fff;
      font-weight: 700;
      border-radius: 999px;
      padding: 8px 14px;
    }
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
      gap: 12px;
    }
    .card {
      text-decoration: none;
      color: inherit;
      border: 1px solid #e2e8f0;
      border-radius: 10px;
      background: #f8fafc;
      padding: 12px;
    }
    .numero {
      color: #0369a1;
      font-weight: 700;
      font-size: 12px;
    }
    h3 {
      margin: 6px 0 0;
      font-size: 16px;
      color: #1e293b;
    }
    .empty {
      color: #64748b;
      margin: 0;
    }
    .error {
      color: #b91c1c;
      font-weight: 600;
      margin: 0 0 12px;
    }
  `],
})
export class LineaList {
  private readonly busService = inject(BusService);
  lineas = signal<LineaResumen[]>([]);
  error = signal('');

  constructor() {
    this.loadLineas();
  }

  async loadLineas() {
    try {
      this.lineas.set(await this.busService.getLineas());
    } catch {
      this.error.set('No se pudieron cargar las lineas.');
    }
  }
}
