import api from './api';
import { type Reserva } from './reserva.service';

export type MesaEstado = 'disponible' | 'ocupada' | 'reservada' | 'mantenimiento';

export interface Mesa {
  id: number;
  numero: number;
  capacidad: number;
  ubicacion: string;
  estado: MesaEstado;
  reservas?: Reserva[];
}

export interface CreateMesaDto {
  numero: number;
  capacidad: number;
  ubicacion: string;
}

export interface UpdateMesaDto {
  numero?: number;
  capacidad?: number;
  ubicacion?: string;
  estado?: MesaEstado;
}

const MesaService = {
  getAllMesas: async (): Promise<Mesa[]> => {
    const response = await api.get<Mesa[]>('/mesas');
    return response.data;
  },

  getMesaById: async (id: number): Promise<Mesa> => {
    const response = await api.get<Mesa>(`/mesas/${id}`);
    return response.data;
  },

  createMesa: async (createMesaDto: CreateMesaDto): Promise<Mesa> => {
    const response = await api.post<Mesa>('/mesas', createMesaDto);
    return response.data;
  },

  updateMesa: async (id: number, updateMesaDto: UpdateMesaDto): Promise<Mesa> => {
    const response = await api.put<Mesa>(`/mesas/${id}`, updateMesaDto);
    return response.data;
  },

  updateMesaEstado: async (id: number, estado: MesaEstado): Promise<Mesa> => {
    const response = await api.patch<Mesa>(`/mesas/${id}/estado`, { estado });
    return response.data;
  },

  deleteMesa: async (id: number): Promise<void> => {
    await api.delete(`/mesas/${id}`);
  },
};

export default MesaService;
