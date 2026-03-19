import {Component, input} from '@angular/core';
import {ParadaAgrupada} from '../parada';

@Component({
  selector: 'app-parada-item',
  imports: [],
  template: `
    <section class="parada">
      <div class="parada-info">
        <span class="parada-id">{{ parada().id }}</span>
        <h3 class="parada-nombre">{{ parada().nombre }}</h3>
      </div>
      <div class="tiempos-container">
        @for (tiempo of parada().tiempos_espera; track $index) {
          <div class="tiempo-espera">{{ tiempo }}</div>
        }
      </div>
    </section>
  `,
  styles: [`
    .parada {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 15px;
      margin: 10px 0;
      background: white;
      border-radius: 8px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }
    .parada-info {
      flex: 1;
    }
    .parada-id {
      display: inline-block;
      background: #007bff;
      color: white;
      padding: 4px 8px;
      border-radius: 4px;
      font-size: 12px;
      font-weight: bold;
      margin-right: 10px;
    }
    .parada-nombre {
      display: inline;
      margin: 0;
      font-size: 16px;
      color: #333;
    }
    .tiempos-container {
      display: flex;
      flex-direction: column;
      gap: 5px;
      align-items: flex-end;
    }
    .tiempo-espera {
      font-weight: bold;
      color: #28a745;
      font-size: 14px;
    }
  `],
})
export class ParadaItem {
  parada = input.required<ParadaAgrupada>();
}
