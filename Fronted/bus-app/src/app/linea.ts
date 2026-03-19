import { Parada } from './parada';

export interface LineaResumen {
  id: number;
  numero: string;
  nombre: string;
}

export interface LineaDetalle extends LineaResumen {
  paradas: Parada[];
}

export interface NewParadaPayload {
  codigo: string;
  nombre: string;
  tiempo_espera: string;
}
