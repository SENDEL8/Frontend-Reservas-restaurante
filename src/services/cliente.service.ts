import api from './api';
import { type Reserva } from './reserva.service'; // Assuming Reserva interface is defined here or will be

export interface Cliente {
  id: number;
  nombre: string;
  apellido: string;
  telefono: string;
  email: string;
  reservationCount?: number; // Added reservationCount
}

export interface CreateClienteDto {
  nombre: string;
  apellido: string;
  telefono: string;
  email: string;
}

export interface UpdateClienteDto {
  nombre?: string;
  apellido?: string;
  telefono?: string;
  email?: string;
}

const ClienteService = {
  getAllClientes: async (): Promise<Cliente[]> => {
    const response = await api.get<Cliente[]>('/clientes');
    return response.data;
  },

  getClienteById: async (id: number): Promise<Cliente> => {
    const response = await api.get<Cliente>(`/clientes/${id}`);
    return response.data;
  },

  createCliente: async (createClienteDto: CreateClienteDto): Promise<Cliente> => {
    const response = await api.post<Cliente>('/clientes', createClienteDto);
    return response.data;
  },

  updateCliente: async (id: number, updateClienteDto: UpdateClienteDto): Promise<Cliente> => {
    const response = await api.put<Cliente>(`/clientes/${id}`, updateClienteDto);
    return response.data;
  },

  deleteCliente: async (id: number): Promise<void> => {
    await api.delete(`/clientes/${id}`);
  },

  getReservasByCliente: async (id: number): Promise<Reserva[]> => {
    const response = await api.get<Reserva[]>(`/clientes/${id}/reservas`);
    return response.data;
  },
};

export default ClienteService;
