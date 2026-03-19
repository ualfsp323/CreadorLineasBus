import {Component, inject, signal} from '@angular/core';
import {BusService} from '../bus.service';
import {LineaDetalle} from '../linea';

interface LineaVista extends LineaDetalle {
  abierta: boolean;
}

@Component({
  selector: 'app-home',
  imports: [],
  template: `
    <section class="hero">
      <h1>Lineas y Paradas</h1>
      <p>Vista inicial de todas las lineas. Abre una linea para ver sus paradas.</p>
    </section>

    @if (error()) {
      <p class="error">{{ error() }}</p>
    }

    <section class="lineas">
      @for (linea of lineas(); track linea.id) {
        <article class="linea-card">
          <div class="linea-head">
            <div>
              <span class="pill">Linea {{ linea.numero }}</span>
              <h2>{{ linea.nombre }}</h2>
            </div>
            <button type="button" (click)="toggleParadas(linea.id)">
              {{ linea.abierta ? 'Ocultar paradas' : 'Ver paradas' }}
            </button>
          </div>

          @if (linea.abierta) {
            <ul class="paradas">
              @for (parada of linea.paradas; track parada.id) {
                <li>
                  <strong>{{ parada.codigo }}</strong>
                  <span>{{ parada.nombre }}</span>
                  <small>{{ parada.tiempo_espera || 'Sin tiempo' }}</small>
                </li>
              } @empty {
                <li class="empty">Esta linea no tiene paradas.</li>
              }
            </ul>
          }
        </article>
      } @empty {
        <p class="empty">No hay lineas creadas todavia.</p>
      }
    </section>
  `,
  styles: [`
    .hero {
      background: linear-gradient(120deg, #0ea5e9 0%, #0f766e 100%);
      padding: 26px;
      border-radius: 14px;
      margin-bottom: 16px;
      color: white;
    }
    .hero h1 {
      margin: 0 0 8px;
      font-size: 30px;
    }
    .hero p {
      margin: 0;
      opacity: 0.95;
    }
    .lineas {
      max-width: 920px;
      margin: 0 auto;
      display: grid;
      gap: 12px;
    }
    .linea-card {
      background: #ffffff;
      border: 1px solid #dbeafe;
      border-radius: 12px;
      padding: 14px;
      box-shadow: 0 6px 14px rgba(15, 23, 42, 0.06);
    }
    .linea-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
    }
    .linea-head h2 {
      margin: 6px 0 0;
      color: #0f172a;
      font-size: 20px;
    }
    .pill {
      display: inline-block;
      background: #0369a1;
      color: white;
      border-radius: 999px;
      font-size: 12px;
      font-weight: 700;
      padding: 4px 10px;
    }
    button {
      border: none;
      border-radius: 8px;
      background: #0284c7;
      color: white;
      font-weight: 700;
      padding: 9px 12px;
      cursor: pointer;
    }
    .paradas {
      list-style: none;
      margin: 12px 0 0;
      padding: 0;
      display: grid;
      gap: 8px;
    }
    .paradas li {
      display: grid;
      grid-template-columns: 110px 1fr auto;
      gap: 8px;
      background: #f8fafc;
      border-radius: 8px;
      padding: 10px;
      align-items: center;
      color: #1e293b;
    }
    .paradas li small {
      color: #0369a1;
      font-weight: 700;
    }
    .empty {
      color: #64748b;
      margin: 8px 0 0;
    }
    .error {
      max-width: 920px;
      margin: 0 auto 12px;
      color: #b91c1c;
      font-weight: 700;
    }
  `],
})
export class Home {
  private readonly busService = inject(BusService);
  lineas = signal<LineaVista[]>([]);
  error = signal('');

  constructor() {
    this.loadLineas();
  }

  async loadLineas() {
    try {
      const resumenes = await this.busService.getLineas();
      const detalles = await Promise.all(resumenes.map((linea) => this.busService.getLineaById(linea.id)));
      this.lineas.set(detalles.map((linea) => ({...linea, abierta: false})));
    } catch {
      this.error.set('No se pudieron cargar las lineas y sus paradas.');
    }
  }

  toggleParadas(lineaId: number) {
    this.lineas.set(
      this.lineas().map((linea) =>
        linea.id === lineaId ? {...linea, abierta: !linea.abierta} : linea
      )
    );
  }
}
