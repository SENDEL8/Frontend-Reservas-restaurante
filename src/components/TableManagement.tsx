import React, { useState, useEffect } from 'react';
import MesaService, { Mesa, CreateMesaDto, UpdateMesaDto, MesaEstado } from '../services/mesa.service';
import { useSocket } from '../context/SocketContext';
import { useAuth } from '../context/AuthContext'; // Import useAuth

const getStatusBadge = (estado: MesaEstado) => {
  const baseClasses = 'px-3 py-1 text-xs font-medium text-white rounded-full';
  switch (estado) {
    case 'disponible':
      return `${baseClasses} bg-green-500`;
    case 'ocupada':
      return `${baseClasses} bg-red-500`;
    case 'reservada':
      return `${baseClasses} bg-yellow-500 text-gray-800`;
    case 'mantenimiento':
      return `${baseClasses} bg-gray-500`;
    default:
      return `${baseClasses} bg-gray-300`;
  }
};

const getProximaLiberacion = (mesa: Mesa): string => {
  if (mesa.estado === 'disponible' || mesa.estado === 'mantenimiento' || !mesa.reservas || mesa.reservas.length === 0) {
    return '-';
  }

  const ahora = new Date();
  const hoyStr = ahora.toISOString().split('T')[0];

  const reservasDeHoy = mesa.reservas.filter(r => 
    r.fecha === hoyStr && (r.estado === 'confirmada' || r.estado === 'pendiente' || r.estado === 'en_curso')
  );

  // 1. Check for currently active reservation
  for (const reserva of reservasDeHoy) {
    const inicio = new Date(`${reserva.fecha}T${reserva.horaInicio}`);
    const fin = new Date(`${reserva.fecha}T${reserva.horaFin}`);
    if (ahora >= inicio && ahora < fin) {
      return reserva.horaFin; // Currently busy, free at...
    }
  }

  // 2. If no active reservation, find the next upcoming reservation
  const upcomingReservas = reservasDeHoy
    .filter(r => new Date(`${r.fecha}T${r.horaInicio}`) > ahora)
    .sort((a, b) => {
      const timeA = new Date(`${a.fecha}T${a.horaInicio}`).getTime();
      const timeB = new Date(`${b.fecha}T${b.horaInicio}`).getTime();
      return timeA - timeB;
    });

  if (upcomingReservas.length > 0) {
    return upcomingReservas[0].horaInicio; // Show start time of the next reservation
  }

  // 3. If no active or upcoming reservations for today
  return '-';
};

const TableManagement: React.FC = () => {
  const [mesas, setMesas] = useState<Mesa[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [showModal, setShowModal] = useState<boolean>(false);
  const [currentMesa, setCurrentMesa] = useState<Mesa | null>(null);
  const [formData, setFormData] = useState<CreateMesaDto | UpdateMesaDto>({
    numero: 0,
    capacidad: 0,
    ubicacion: '',
  });
  const { socket } = useSocket();
  const { user } = useAuth(); // Get user from auth context
  const userRole = user?.rol?.rol; // Get user's role

  const fetchMesas = async () => {
    try {
      // setLoading(true); // Only set loading on initial fetch
      const data = await MesaService.getAllMesas();
      setMesas(data);
    } catch (err) {
      setError('Failed to fetch mesas.');
      console.error('Error fetching mesas:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMesas();

    if (socket) {
      socket.on('mesas_updated', fetchMesas);

      return () => {
        socket.off('mesas_updated', fetchMesas);
      };
    }
  }, [socket]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]:
        name === 'numero' || name === 'capacidad'
          ? value === ''
            ? 0
            : parseInt(value)
          : value,
    }));
  };

  const handleCreateOrUpdateMesa = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (currentMesa) {
        await MesaService.updateMesa(currentMesa.id, formData);
      } else {
        await MesaService.createMesa(formData as CreateMesaDto);
      }
      setShowModal(false);
      setFormData({ numero: 0, capacidad: 0, ubicacion: '' });
      setCurrentMesa(null);
      // No need to call fetchMesas() here, WebSocket will trigger it
    } catch (err) {
      setError('Failed to save mesa.');
      console.error('Error saving mesa:', err);
    }
  };

  const handleDeleteMesa = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this table?')) {
      try {
        await MesaService.deleteMesa(id);
        // No need to call fetchMesas() here, WebSocket will trigger it
      } catch (err) {
        setError('Failed to delete mesa.');
        console.error('Error deleting mesa:', err);
      }
    }
  };

  const handleToggleEstado = async (mesa: Mesa) => {
    const newEstado = mesa.estado === 'disponible' ? 'ocupada' : 'disponible';
    try {
      await MesaService.updateMesaEstado(mesa.id, newEstado);
      // No need to call fetchMesas() here, WebSocket will trigger it
    } catch (err) {
      setError('Failed to update table status.');
      console.error('Error updating status:', err);
    }
  };

  const openCreateModal = () => {
    setCurrentMesa(null);
    setFormData({ numero: 0, capacidad: 0, ubicacion: '' });
    setShowModal(true);
  };

  const openEditModal = (mesa: Mesa) => {
    setCurrentMesa(mesa);
    setFormData({ numero: mesa.numero, capacidad: mesa.capacidad, ubicacion: mesa.ubicacion });
    setShowModal(true);
  };

  if (loading) {
    return <div className="p-4 text-center">Loading tables...</div>;
  }

  if (error) {
    return <div className="p-4 text-center text-red-500">Error: {error}</div>;
  }

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Gestión de Mesas</h1>

      {(userRole === 'admin' || userRole === 'recepcionista') && (
        <button
          onClick={openCreateModal}
          className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded mb-4"
        >
          Crear Nueva Mesa
        </button>
      )}

      <div className="overflow-x-auto bg-white rounded-lg shadow">
        <table className="min-w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Número</th>
              <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Capacidad</th>
              <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Ubicación</th>
              <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Estado</th>
              <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Próxima Liberación</th>
              <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {mesas.map((mesa) => (
              <tr key={mesa.id} className="hover:bg-gray-50">
                <td className="py-4 px-4 whitespace-nowrap">{mesa.numero}</td>
                <td className="py-4 px-4 whitespace-nowrap">{mesa.capacidad}</td>
                <td className="py-4 px-4 whitespace-nowrap">{mesa.ubicacion}</td>
                <td className="py-4 px-4 whitespace-nowrap">
                  <span className={getStatusBadge(mesa.estado)}>
                    {mesa.estado.charAt(0).toUpperCase() + mesa.estado.slice(1)}
                  </span>
                </td>
                <td className="py-4 px-4 whitespace-nowrap font-medium">{getProximaLiberacion(mesa)}</td>
                <td className="py-4 px-4 whitespace-nowrap text-sm font-medium">
                  {(userRole === 'admin' || userRole === 'recepcionista') && (
                    <>
                      <button
                        onClick={() => handleToggleEstado(mesa)}
                        className="text-indigo-600 hover:text-indigo-900 mr-4"
                        title="Toggle Status"
                      >
                        Cambiar Estado
                      </button>
                      {userRole === 'admin' && ( // Only show edit for admin
                        <button
                          onClick={() => openEditModal(mesa)}
                          className="text-yellow-600 hover:text-yellow-900 mr-4"
                        >
                          Editar
                        </button>
                      )}
                      {userRole === 'admin' && ( // Only show delete for admin
                        <button
                          onClick={() => handleDeleteMesa(mesa.id)}
                          className="text-red-600 hover:text-red-900"
                        >
                          Eliminar
                        </button>
                      )}
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">{currentMesa ? 'Editar Mesa' : 'Crear Nueva Mesa'}</h2>
            <form onSubmit={handleCreateOrUpdateMesa}>
              <div className="mb-4">
                <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="numero">
                  Número de Mesa
                </label>
                <input
                  type="number"
                  name="numero"
                  id="numero"
                  value={formData.numero}
                  onChange={handleInputChange}
                  className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                  required
                />
              </div>
              <div className="mb-4">
                <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="capacidad">
                  Capacidad
                </label>
                <input
                  type="number"
                  name="capacidad"
                  id="capacidad"
                  value={formData.capacidad}
                  onChange={handleInputChange}
                  className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                  required
                />
              </div>
              <div className="mb-4">
                <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="ubicacion">
                  Ubicación
                </label>
                <input
                  type="text"
                  name="ubicacion"
                  id="ubicacion"
                  value={formData.ubicacion}
                  onChange={handleInputChange}
                  className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                  required
                />
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="bg-gray-500 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded mr-2"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
                >
                  {currentMesa ? 'Guardar Cambios' : 'Crear Mesa'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TableManagement;