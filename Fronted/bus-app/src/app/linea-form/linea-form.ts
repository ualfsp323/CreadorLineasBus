import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { BusService } from '../bus.service';

@Component({
  selector: 'app-linea-form',
  imports: [FormsModule, RouterLink],
  template: `
    <section class="panel">
      <a routerLink="/lineas" class="back">Volver a lineas</a>
      <h2>Crear linea</h2>
      <p class="hint">Crea la linea y luego entra en su detalle para asignar o crear paradas.</p>

      <form (ngSubmit)="createLinea()" class="form">
        <label>
          Numero de linea
          <input
            name="numero"
            [(ngModel)]="numero"
            placeholder="Ej: 14"
            required
          />
        </label>

        <label>
          Nombre de linea
          <input
            name="nombre"
            [(ngModel)]="nombre"
            placeholder="Ej: Centro - Estacion"
            required
          />
        </label>

        <button type="submit" [disabled]="saving()">
          {{ saving() ? 'Guardando...' : 'Crear linea' }}
        </button>
      </form>

      @if (error()) {
        <p class="error">{{ error() }}</p>
      }

      @if (success()) {
        <p class="success">{{ success() }}</p>
      }
    </section>
  `,
  styles: [`
    .panel {
      background: #ffffff;
      border-radius: 12px;
      box-shadow: 0 10px 30px rgba(2, 6, 23, 0.08);
      padding: 24px;
      max-width: 900px;
      margin: 0 auto;
    }
    .back {
      text-decoration: none;
      color: #0369a1;
      font-weight: 700;
      display: inline-block;
      margin-bottom: 10px;
    }
    h2 {
      margin: 0;
      color: #0f172a;
      font-size: 28px;
    }
    .hint {
      margin: 8px 0 20px;
      color: #475569;
    }
    .form {
      display: grid;
      gap: 14px;
    }
    label {
      display: grid;
      gap: 6px;
      color: #334155;
      font-weight: 600;
    }
    input {
      border: 1px solid #cbd5e1;
      border-radius: 8px;
      padding: 10px 12px;
      font-size: 15px;
    }
    button {
      margin-top: 10px;
      border: none;
      border-radius: 10px;
      padding: 12px 16px;
      font-weight: 700;
      background: #0369a1;
      color: white;
      cursor: pointer;
      width: fit-content;
    }
    button:disabled {
      opacity: 0.7;
      cursor: not-allowed;
    }
    .error {
      margin-top: 14px;
      color: #b91c1c;
      font-weight: 600;
    }
    .success {
      margin-top: 14px;
      color: #15803d;
      font-weight: 600;
    }
  `],
})
export class LineaForm {
  private readonly busService = inject(BusService);
  private readonly router = inject(Router);

  numero = '';
  nombre = '';
  saving = signal(false);
  error = signal('');
  success = signal('');

  async createLinea() {
    this.error.set('');
    this.success.set('');

    if (!this.numero.trim() || !this.nombre.trim()) {
      this.error.set('Numero y nombre son obligatorios.');
      return;
    }

    this.saving.set(true);
    try {
      const id = await this.busService.createLinea(this.numero.trim(), this.nombre.trim());
      this.success.set(`Linea creada con id ${id}.`);
      await this.router.navigate(['/lineas', id]);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Error inesperado al crear la linea.';
      this.error.set(message);
    } finally {
      this.saving.set(false);
    }
  }
}
