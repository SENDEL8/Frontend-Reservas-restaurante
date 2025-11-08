import api from './api';

export interface Mesa {
  id: number;
  numero: number;
  capacidad: number;
  ubicacion: string;
  disponible: boolean;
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
  disponible?: boolean;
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

  deleteMesa: async (id: number): Promise<void> => {
    await api.delete(`/mesas/${id}`);
  },

  getMesasStatus: async (): Promise<Mesa[]> => {
    const response = await api.get<Mesa[]>('/mesas/status');
    return response.data;
  },
};

export default MesaService;
