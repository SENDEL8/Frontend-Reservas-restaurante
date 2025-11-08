import React, { useState, useEffect } from 'react';
import UserService, { User, RegisterUserDto, Role, RoleName } from '../services/user.service'; // Import Role and RoleName from user.service

const UserManagement: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [roles, setRoles] = useState<Role[]>([]); // Change to Role[]
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [showCreateModal, setShowCreateModal] = useState<boolean>(false);
  const [showEditModal, setShowEditModal] = useState<boolean>(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [newUserData, setNewUserData] = useState<RegisterUserDto>({
    nombre: '',
    usuario: '',
    contrasena: '',
    rol: RoleName.VIEWER, // Default role
  });
  const [selectedRole, setSelectedRole] = useState<RoleName>(RoleName.VIEWER);

  useEffect(() => {
    fetchUsersAndRoles();
  }, []);

  const fetchUsersAndRoles = async () => {
    try {
      setLoading(true);
      const [usersData, rolesData] = await Promise.all([
        UserService.getAllUsers(),
        UserService.getAllRoles(),
      ]);
      setUsers(usersData);
      setRoles(rolesData); // rolesData is now Role[]
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch users or roles.');
      console.error('Error fetching users or roles:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleNewUserChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setNewUserData((prev) => ({ ...prev, [name]: value }));
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await UserService.registerUser(newUserData);
      setShowCreateModal(false);
      setNewUserData({ nombre: '', usuario: '', contrasena: '', rol: RoleName.VIEWER });
      fetchUsersAndRoles();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create user.');
      console.error('Error creating user:', err);
    }
  };

  const openEditModal = (user: User) => {
    setCurrentUser(user);
    setSelectedRole(user.rol.rol);
    setShowEditModal(true);
  };

  const handleUpdateUserRole = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    try {
      await UserService.updateUserRole(currentUser.id, selectedRole);
      setShowEditModal(false);
      setCurrentUser(null);
      fetchUsersAndRoles();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to update user role.');
      console.error('Error updating user role:', err);
    }
  };

  const handleDeleteUser = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        await UserService.deleteUser(id);
        fetchUsersAndRoles();
      } catch (err: any) {
        setError(err.response?.data?.message || 'Failed to delete user.');
        console.error('Error deleting user:', err);
      }
    }
  };

  if (loading) {
    return <div className="p-4 text-center">Loading user data...</div>;
  }

  if (error) {
    return <div className="p-4 text-center text-red-500">Error: {error}</div>;
  }

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Gestión de Usuarios</h1>

      <button
        onClick={() => setShowCreateModal(true)}
        className="bg-green-500 hover:bg-green-700 text-white font-bold py-2 px-4 rounded mb-4"
      >
        Crear Nuevo Usuario
      </button>

      <div className="overflow-x-auto">
        <table className="min-w-full bg-white border border-gray-200">
          <thead>
            <tr>
              <th className="py-2 px-4 border-b">ID</th>
              <th className="py-2 px-4 border-b">Nombre</th>
              <th className="py-2 px-4 border-b">Usuario</th>
              <th className="py-2 px-4 border-b">Rol</th>
              <th className="py-2 px-4 border-b">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id}>
                <td className="py-2 px-4 border-b text-center">{user.id}</td>
                <td className="py-2 px-4 border-b text-center">{user.nombre}</td>
                <td className="py-2 px-4 border-b text-center">{user.usuario}</td>
                <td className="py-2 px-4 border-b text-center">{user.rol.rol}</td>
                <td className="py-2 px-4 border-b text-center">
                  <button
                    onClick={() => openEditModal(user)}
                    className="bg-yellow-500 hover:bg-yellow-700 text-white font-bold py-1 px-2 rounded mr-2"
                  >
                    Editar Rol
                  </button>
                  <button
                    onClick={() => handleDeleteUser(user.id)}
                    className="bg-red-500 hover:bg-red-700 text-white font-bold py-1 px-2 rounded"
                  >
                    Eliminar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Create User Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center">
          <div className="bg-white p-6 rounded-lg shadow-lg w-1/3">
            <h2 className="text-xl font-bold mb-4">Crear Nuevo Usuario</h2>
            <form onSubmit={handleCreateUser}>
              <div className="mb-4">
                <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="nombre">
                  Nombre
                </label>
                <input
                  type="text"
                  name="nombre"
                  id="nombre"
                  value={newUserData.nombre}
                  onChange={handleNewUserChange}
                  className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                  required
                />
              </div>
              <div className="mb-4">
                <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="usuario">
                  Usuario
                </label>
                <input
                  type="text"
                  name="usuario"
                  id="usuario"
                  value={newUserData.usuario}
                  onChange={handleNewUserChange}
                  className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                  required
                />
              </div>
              <div className="mb-4">
                <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="contrasena">
                  Contraseña
                </label>
                <input
                  type="password"
                  name="contrasena"
                  id="contrasena"
                  value={newUserData.contrasena}
                  onChange={handleNewUserChange}
                  className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                  required
                />
              </div>
              <div className="mb-4">
                <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="rol">
                  Rol
                </label>
                <select
                  name="rol"
                  id="rol"
                  value={newUserData.rol}
                  onChange={handleNewUserChange}
                  className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                  required
                >
                  {roles.map((role) => (
                    <option key={role.rol} value={role.rol}> {/* Use role.rol for value and display */}
                      {role.rol}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="bg-gray-500 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded mr-2"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
                >
                  Crear Usuario
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit User Role Modal */}
      {showEditModal && currentUser && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center">
          <div className="bg-white p-6 rounded-lg shadow-lg w-1/3">
            <h2 className="text-xl font-bold mb-4">Editar Rol de {currentUser.usuario}</h2>
            <form onSubmit={handleUpdateUserRole}>
              <div className="mb-4">
                <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="edit-rol">
                  Rol
                </label>
                <select
                  name="rol"
                  id="edit-rol"
                  value={selectedRole}
                  onChange={(e) => setSelectedRole(e.target.value as RoleName)}
                  className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                  required
                >
                  {roles.map((role) => (
                    <option key={role.rol} value={role.rol}> {/* Use role.rol for value and display */}
                      {role.rol}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="bg-gray-500 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded mr-2"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
                >
                  Guardar Cambios
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserManagement;
