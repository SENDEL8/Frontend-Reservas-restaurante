import api from './api';

// Define RoleName enum locally for frontend use
export enum RoleName {
  ADMIN = 'admin',
  RECEPCIONISTA = 'recepcionista',
  VIEWER = 'viewer',
}

// Define Role interface locally for frontend use
export interface Role {
  id: number;
  rol: RoleName;
}

export interface User {
  id: number;
  nombre: string;
  usuario: string;
  rol: {
    id: number;
    rol: RoleName;
  };
}

export interface RegisterUserDto {
  nombre: string;
  usuario: string;
  contrasena: string;
  rol: RoleName;
}

export interface UpdateUserDto {
  nombre: string;
  usuario: string;
  rol: RoleName;
  contrasena?: string; // Make password optional
}

const UserService = {
  getAllUsers: async (): Promise<User[]> => {
    const response = await api.get<User[]>('/auth/users');
    return response.data;
  },

  registerUser: async (userData: RegisterUserDto): Promise<User> => {
    const response = await api.post<User>('/auth/register', userData);
    return response.data;
  },

  updateUser: async (id: number, userData: UpdateUserDto): Promise<User> => {
    const response = await api.patch<User>(`/auth/users/${id}`, userData);
    return response.data;
  },

  updateUserRole: async (id: number, roleName: RoleName): Promise<User> => {
    const response = await api.patch<User>(`/auth/users/${id}/role`, { roleName });
    return response.data;
  },

  deleteUser: async (id: number): Promise<void> => {
    await api.delete(`/auth/users/${id}`);
  },

  getAllRoles: async (): Promise<Role[]> => {
    const response = await api.get<Role[]>(`/auth/roles`);
    return response.data;
  },
};

export default UserService;

