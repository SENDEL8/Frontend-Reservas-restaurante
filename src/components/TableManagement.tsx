import React, { useState, useEffect } from 'react';
import MesaService, { Mesa, CreateMesaDto, UpdateMesaDto } from '../services/mesa.service';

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

  useEffect(() => {
    fetchMesas();
  }, []);

  const fetchMesas = async () => {
    try {
      setLoading(true);
      const data = await MesaService.getAllMesas();
      setMesas(data);
    } catch (err) {
      setError('Failed to fetch mesas.');
      console.error('Error fetching mesas:', err);
    } finally {
      setLoading(false);
    }
  };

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
      fetchMesas();
    } catch (err) {
      setError('Failed to save mesa.');
      console.error('Error saving mesa:', err);
    }
  };

  const handleDeleteMesa = async (id: number) => {
    try {
      await MesaService.deleteMesa(id);
      fetchMesas();
    } catch (err) {
      setError('Failed to delete mesa.');
      console.error('Error deleting mesa:', err);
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

      <button
        onClick={openCreateModal}
        className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded mb-4"
      >
        Crear Nueva Mesa
      </button>

      <div className="overflow-x-auto">
        <table className="min-w-full bg-white border border-gray-200">
          <thead>
            <tr>
              <th className="py-2 px-4 border-b">Número</th>
              <th className="py-2 px-4 border-b">Capacidad</th>
              <th className="py-2 px-4 border-b">Ubicación</th>
              <th className="py-2 px-4 border-b">Disponible</th>
              <th className="py-2 px-4 border-b">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {mesas.map((mesa) => (
              <tr key={mesa.id}>
                <td className="py-2 px-4 border-b text-center">{mesa.numero}</td>
                <td className="py-2 px-4 border-b text-center">{mesa.capacidad}</td>
                <td className="py-2 px-4 border-b text-center">{mesa.ubicacion}</td>
                <td className="py-2 px-4 border-b text-center">{mesa.disponible ? 'Sí' : 'No'}</td>
                <td className="py-2 px-4 border-b text-center">
                  <button
                    onClick={() => openEditModal(mesa)}
                    className="bg-yellow-500 hover:bg-yellow-700 text-white font-bold py-1 px-2 rounded mr-2"
                  >
                    Editar
                  </button>
                  <button
                    onClick={() => handleDeleteMesa(mesa.id)}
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

      {showModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center">
          <div className="bg-white p-6 rounded-lg shadow-lg w-1/3">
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