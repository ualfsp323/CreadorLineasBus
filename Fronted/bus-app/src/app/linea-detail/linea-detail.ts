import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { BusService } from '../bus.service';
import { LineaDetalle } from '../linea';
import { Parada } from '../parada';

@Component({
  selector: 'app-linea-detail',
  imports: [FormsModule, RouterLink],
  template: `
    <section class="panel">
      <a routerLink="/lineas" class="back">Volver a lineas</a>

      @if (linea()) {
        <h2>Linea {{ linea()!.numero }} - {{ linea()!.nombre }}</h2>
      }

      @if (error()) {
        <p class="error">{{ error() }}</p>
      }

      @if (success()) {
        <p class="success">{{ success() }}</p>
      }

      <section class="block">
        <h3>Paradas asignadas</h3>
        <ul>
          @for (parada of linea()?.paradas ?? []; track parada.id) {
            <li>{{ parada.codigo }} - {{ parada.nombre }} ({{ parada.tiempo_espera || 's/d' }})</li>
          } @empty {
            <li>No hay paradas en esta linea.</li>
          }
        </ul>
      </section>

      <section class="block">
        <h3>Asignar parada existente</h3>
        <div class="row">
          <select name="paradaSelect" [(ngModel)]="selectedParadaId">
            <option [ngValue]="null">Selecciona una parada</option>
            @for (parada of availableParadas(); track parada.id) {
              <option [ngValue]="parada.id">{{ parada.codigo }} - {{ parada.nombre }}</option>
            }
          </select>
          <button (click)="assignSelectedParada()" [disabled]="saving()">Asignar</button>
        </div>
      </section>

      <section class="block">
        <h3>Crear parada y asignar</h3>
        <div class="form-grid">
          <input name="codigo" [(ngModel)]="newCodigo" placeholder="Codigo (ej: P301)" />
          <input name="nombre" [(ngModel)]="newNombre" placeholder="Nombre de parada" />
          <input name="tiempo" [(ngModel)]="newTiempo" placeholder="Tiempo espera (ej: 7 min)" />
        </div>
        <button (click)="createAndAssignParada()" [disabled]="saving()">Crear y asignar</button>
      </section>
    </section>
  `,
  styles: [`
    .panel {
      background: #fff;
      border-radius: 14px;
      padding: 24px;
      max-width: 920px;
      margin: 0 auto;
      box-shadow: 0 12px 28px rgba(15, 23, 42, 0.08);
    }
    .back {
      text-decoration: none;
      color: #0369a1;
      font-weight: 700;
    }
    h2 {
      margin: 10px 0 16px;
      color: #0f172a;
    }
    .block {
      border-top: 1px solid #e2e8f0;
      padding-top: 14px;
      margin-top: 14px;
    }
    h3 {
      margin: 0 0 10px;
      color: #334155;
    }
    ul {
      margin: 0;
      padding-left: 20px;
      color: #1e293b;
    }
    .row {
      display: flex;
      gap: 10px;
      flex-wrap: wrap;
      align-items: center;
    }
    select,
    input {
      border: 1px solid #cbd5e1;
      border-radius: 8px;
      padding: 10px 12px;
      min-width: 240px;
      font-size: 14px;
    }
    .form-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 10px;
      margin-bottom: 10px;
    }
    button {
      border: none;
      border-radius: 8px;
      padding: 10px 12px;
      background: #0f766e;
      color: #fff;
      font-weight: 700;
      cursor: pointer;
    }
    .error {
      color: #b91c1c;
      font-weight: 700;
    }
    .success {
      color: #15803d;
      font-weight: 700;
    }
  `],
})
export class LineaDetail {
  private readonly route = inject(ActivatedRoute);
  private readonly busService = inject(BusService);

  linea = signal<LineaDetalle | null>(null);
  allParadas = signal<Parada[]>([]);
  saving = signal(false);
  error = signal('');
  success = signal('');

  selectedParadaId: number | null = null;
  newCodigo = '';
  newNombre = '';
  newTiempo = '';

  constructor() {
    this.loadData();
  }

  availableParadas(): Parada[] {
    const linea = this.linea();
    if (!linea) {
      return this.allParadas();
    }

    const currentIds = new Set(linea.paradas.map((p) => p.id));
    return this.allParadas().filter((p) => !currentIds.has(p.id));
  }

  async loadData() {
    const idParam = this.route.snapshot.paramMap.get('id');
    const id = Number(idParam);
    if (!Number.isFinite(id)) {
      this.error.set('Linea invalida.');
      return;
    }

    try {
      const [linea, paradas] = await Promise.all([
        this.busService.getLineaById(id),
        this.busService.getAllParadas(),
      ]);
      this.linea.set(linea);
      this.allParadas.set(paradas);
    } catch {
      this.error.set('No se pudo cargar la linea.');
    }
  }

  async assignSelectedParada() {
    const linea = this.linea();
    if (!linea || this.selectedParadaId === null) {
      this.error.set('Selecciona una parada para asignar.');
      return;
    }

    this.error.set('');
    this.success.set('');
    this.saving.set(true);

    try {
      await this.busService.addParadaToLinea(linea.id, this.selectedParadaId);
      this.success.set('Parada asignada correctamente.');
      this.selectedParadaId = null;
      await this.loadData();
    } catch (err) {
      this.error.set(err instanceof Error ? err.message : 'No se pudo asignar la parada.');
    } finally {
      this.saving.set(false);
    }
  }

  async createAndAssignParada() {
    const linea = this.linea();
    if (!linea) {
      this.error.set('Linea invalida.');
      return;
    }

    if (!this.newCodigo.trim() || !this.newNombre.trim()) {
      this.error.set('Codigo y nombre son obligatorios para la parada.');
      return;
    }

    this.error.set('');
    this.success.set('');
    this.saving.set(true);

    try {
      const parada = await this.busService.createParada({
        codigo: this.newCodigo.trim(),
        nombre: this.newNombre.trim(),
        tiempo_espera: this.newTiempo.trim(),
      });

      await this.busService.addParadaToLinea(linea.id, parada.id);
      this.success.set('Parada creada y asignada correctamente.');
      this.newCodigo = '';
      this.newNombre = '';
      this.newTiempo = '';
      await this.loadData();
    } catch (err) {
      this.error.set(err instanceof Error ? err.message : 'No se pudo crear y asignar la parada.');
    } finally {
      this.saving.set(false);
    }
  }
}
