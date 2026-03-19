import { Component, input, output } from '@angular/core';
import { Parada } from '../parada';

@Component({
  selector: 'app-parada-selector',
  imports: [],
  template: `
    <section class="selector">
      <h3>Paradas disponibles</h3>
      <div class="grid">
        @for (parada of paradas(); track parada.id) {
          <label class="item">
            <input
              #check
              type="checkbox"
              [checked]="isSelected(parada.id)"
              (change)="onCheck(parada.id, check.checked)"
            />
            <div>
              <span class="codigo">{{ parada.id }}</span>
              <span class="nombre">{{ parada.nombre }}</span>
            </div>
          </label>
        }
      </div>
    </section>
  `,
  styles: [`
    .selector {
      margin-top: 16px;
    }
    h3 {
      margin: 0 0 10px;
      color: #333;
    }
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
      gap: 10px;
    }
    .item {
      display: flex;
      gap: 10px;
      align-items: center;
      padding: 10px;
      border: 1px solid #d9d9d9;
      border-radius: 8px;
      background: #fff;
      cursor: pointer;
    }
    .codigo {
      display: inline-block;
      background: #0ea5e9;
      color: #fff;
      border-radius: 999px;
      font-size: 11px;
      padding: 2px 8px;
      margin-right: 8px;
    }
    .nombre {
      color: #222;
      font-size: 14px;
    }
  `],
})
export class ParadaSelector {
  paradas = input.required<Parada[]>();
  selectedIds = input<number[]>([]);
  selectedIdsChange = output<number[]>();

  onCheck(id: number, checked: boolean) {
    const current = this.selectedIds();
    if (checked) {
      if (!current.includes(id)) {
        this.selectedIdsChange.emit([...current, id]);
      }
      return;
    }
    this.selectedIdsChange.emit(current.filter((value) => value !== id));
  }

  isSelected(id: number): boolean {
    return this.selectedIds().includes(id);
  }
}
