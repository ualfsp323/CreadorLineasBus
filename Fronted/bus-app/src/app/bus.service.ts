import {Injectable} from '@angular/core';
import {Parada} from './parada';
import {LineaDetalle, LineaResumen, NewParadaPayload} from './linea';

interface SeedParadaItem {
  id: string;
  nombre: string;
  tiempo_espera: string;
}

interface SeedParadasFile {
  paradas: SeedParadaItem[];
}

@Injectable({providedIn: 'root'})
export class BusService {
  private readonly paradasUrl = 'http://localhost:8081/api/paradas';
  private readonly lineasUrl = 'http://localhost:8081/api/lineas';
  private readonly linea11DataUrl = '/linea11-paradas.json';
  private readonly linea11Numero = '11';
  private readonly linea11Nombre = 'Linea 11';
  private seedLinea11Promise: Promise<void> | null = null;

  async getAllParadas(): Promise<Parada[]> {
    const data = await fetch(this.paradasUrl);
    return (await data.json()) ?? [];
  }

  async getParadaById(id: number): Promise<Parada | undefined> {
    const data = await fetch(`${this.paradasUrl}/${id}`);
    return (await data.json()) ?? undefined;
  }

  async getLineas(): Promise<LineaResumen[]> {
    await this.ensureLinea11Seeded();

    const response = await fetch(this.lineasUrl);
    if (!response.ok) {
      throw new Error('No se pudieron cargar las lineas.');
    }

    return (await response.json()) ?? [];
  }

  async getLineaById(id: number): Promise<LineaDetalle> {
    const response = await fetch(`${this.lineasUrl}/${id}`);
    if (!response.ok) {
      throw new Error('No se pudo cargar la linea.');
    }

    return await response.json() as LineaDetalle;
  }

  async createLinea(numero: string, nombre: string): Promise<number> {
    const response = await fetch(this.lineasUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({numero, nombre}),
    });

    if (!response.ok) {
      throw new Error('No se pudo crear la linea.');
    }

    const body = await this.readJson(response);
    const bodyId = body?.['id'];
    if (typeof bodyId === 'number') {
      return bodyId;
    }

    const location = response.headers.get('Location');
    const match = location?.match(/\/api\/lineas\/(\d+)$/);
    if (!match) {
      throw new Error('No se pudo obtener el id de la linea creada.');
    }

    return Number(match[1]);
  }

  async createParada(payload: NewParadaPayload): Promise<Parada> {
    const response = await fetch(this.paradasUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const message = await this.readErrorMessage(response, 'No se pudo crear la parada.');
      throw new Error(message);
    }

    return await response.json() as Parada;
  }

  async addParadaToLinea(lineaId: number, paradaId: number): Promise<void> {
    const response = await fetch(`${this.lineasUrl}/${lineaId}/paradas`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({paradaId}),
    });

    if (!response.ok) {
      throw new Error(`No se pudo asociar la parada ${paradaId} a la linea.`);
    }
  }

  private async readJson(response: Response): Promise<Record<string, unknown> | null> {
    try {
      return (await response.json()) as Record<string, unknown>;
    } catch {
      return null;
    }
  }

  private async readErrorMessage(response: Response, fallback: string): Promise<string> {
    const body = await this.readJson(response);
    const error = body?.['error'];
    return typeof error === 'string' ? error : fallback;
  }

  private async ensureLinea11Seeded(): Promise<void> {
    if (this.seedLinea11Promise) {
      return this.seedLinea11Promise;
    }

    this.seedLinea11Promise = this.seedLinea11().finally(() => {
      this.seedLinea11Promise = null;
    });

    return this.seedLinea11Promise;
  }

  private async seedLinea11(): Promise<void> {
    const seedParadas = await this.loadSeedParadas();
    if (seedParadas.length === 0) {
      return;
    }

    const lineas = await this.fetchLineasRaw();
    let linea11 = lineas.find((linea) => linea.numero === this.linea11Numero);

    if (!linea11) {
      const lineaId = await this.createLinea(this.linea11Numero, this.linea11Nombre);
      linea11 = {
        id: lineaId,
        numero: this.linea11Numero,
        nombre: this.linea11Nombre,
      };
    }

    const detalle = await this.getLineaById(linea11.id);
    if (detalle.paradas.length >= seedParadas.length) {
      return;
    }

    const paradasExistentes = await this.getAllParadas();
    const paradaIdByCodigo = new Map<string, number>();
    for (const parada of paradasExistentes) {
      paradaIdByCodigo.set(String(parada.codigo), parada.id);
    }

    for (const seedParada of seedParadas) {
      if (paradaIdByCodigo.has(seedParada.codigo)) {
        continue;
      }

      try {
        const creada = await this.createParada(seedParada);
        paradaIdByCodigo.set(seedParada.codigo, creada.id);
      } catch {
        const recarga = await this.getAllParadas();
        const duplicada = recarga.find((p) => String(p.codigo) === seedParada.codigo);
        if (duplicada) {
          paradaIdByCodigo.set(seedParada.codigo, duplicada.id);
        }
      }
    }

    const detalleActualizado = await this.getLineaById(linea11.id);
    const paradasAsignadas = new Set(detalleActualizado.paradas.map((parada) => parada.id));

    for (const seedParada of seedParadas) {
      const paradaId = paradaIdByCodigo.get(seedParada.codigo);
      if (!paradaId || paradasAsignadas.has(paradaId)) {
        continue;
      }

      await this.addParadaToLinea(linea11.id, paradaId);
      paradasAsignadas.add(paradaId);
    }
  }

  private async fetchLineasRaw(): Promise<LineaResumen[]> {
    const response = await fetch(this.lineasUrl);
    if (!response.ok) {
      throw new Error('No se pudieron cargar las lineas.');
    }

    return (await response.json()) ?? [];
  }

  private async loadSeedParadas(): Promise<NewParadaPayload[]> {
    const response = await fetch(this.linea11DataUrl);
    if (!response.ok) {
      return [];
    }

    const json = (await response.json()) as SeedParadasFile;
    const uniqueByCodigo = new Map<string, NewParadaPayload>();

    for (const parada of json.paradas ?? []) {
      const codigo = String(parada.id ?? '').trim();
      const nombre = String(parada.nombre ?? '').trim();
      if (!codigo || !nombre || uniqueByCodigo.has(codigo)) {
        continue;
      }

      uniqueByCodigo.set(codigo, {
        codigo,
        nombre,
        tiempo_espera: String(parada.tiempo_espera ?? '').trim(),
      });
    }

    return Array.from(uniqueByCodigo.values());
  }
}
