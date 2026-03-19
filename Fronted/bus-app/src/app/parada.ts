export interface Parada {
  id: number;
  codigo: string;
  nombre: string;
  tiempo_espera: string;
}

export interface ParadaAgrupada {
  id: number;
  nombre: string;
  tiempos_espera: string[];
}
