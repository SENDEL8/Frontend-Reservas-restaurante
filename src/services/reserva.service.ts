import api from './api';
import { type Mesa } from './mesa.service';
import { type Cliente } from './cliente.service';

export interface Reserva {
  id: number;
  fecha: string;
  horaInicio: string;
  horaFin: string;
  numeroPersonas: number;
  estado: string; // e.g., 'confirmada', 'pendiente', 'cancelada'
  cliente: Cliente;
  mesa: Mesa;
}

export interface CreateReservaDto {
  fecha: string;
  horaInicio: string;
  horaFin: string;
  personas: number;
  clienteId: number;
  mesaId: number;
}

export interface UpdateReservaDto {
  fecha?: string;
  horaInicio?: string;
  horaFin?: string;
  numeroPersonas?: number;
  estado?: string;
  clienteId?: number;
  mesaId?: number;
}

const ReservaService = {
  getAllReservas: async (): Promise<Reserva[]> => {
    const response = await api.get<Reserva[]>('/reservas');
    return response.data;
  },

  getReservaById: async (id: number): Promise<Reserva> => {
    const response = await api.get<Reserva>(`/reservas/${id}`);
    return response.data;
  },

  createReserva: async (createReservaDto: CreateReservaDto): Promise<Reserva> => {
    const response = await api.post<Reserva>('/reservas', createReservaDto);
    return response.data;
  },

  updateReserva: async (id: number, updateReservaDto: UpdateReservaDto): Promise<Reserva> => {
    const response = await api.put<Reserva>(`/reservas/${id}`, updateReservaDto);
    return response.data;
  },

  cancelarReserva: async (id: number): Promise<Reserva> => {
    const response = await api.patch<Reserva>(`/reservas/${id}/cancelar`);
    return response.data;
  },

  deleteReserva: async (id: number): Promise<void> => {
    await api.delete(`/reservas/${id}`);
  },

  findDisponibilidad: async (fecha: string, hora: string, numeroPersonas: number): Promise<Mesa[]> => {
    const response = await api.get<Mesa[]>(`/reservas/disponibilidad`, {
      params: { fecha, hora, personas: numeroPersonas },
    });
    return response.data;
  },

  getReservasDelDia: async (): Promise<Reserva[]> => {
    const response = await api.get<Reserva[]>('/reservas/dia');
    return response.data;
  },
};

export default ReservaService;
