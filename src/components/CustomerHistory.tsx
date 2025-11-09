import React, { useState, useEffect } from 'react';
import ClienteService, { type Cliente } from '../services/cliente.service';
import { type Reserva } from '../services/reserva.service';
import ClienteModal from './ClienteModal';
import HistoryModal from './HistoryModal';
import { useSocket } from '../context/SocketContext';
import { useAuth } from '../context/AuthContext'; // Import useAuth

const CustomerHistory: React.FC = () => {
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [filteredClientes, setFilteredClientes] = useState<Cliente[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>('');

  // State for ClienteModal
  const [isClienteModalOpen, setIsClienteModalOpen] = useState(false);
  const [clienteToEdit, setClienteToEdit] = useState<Cliente | null>(null);

  // State for HistoryModal
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);
  const [historyData, setHistoryData] = useState<{ cliente: Cliente | null; reservas: Reserva[] }>({ cliente: null, reservas: [] });
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState<string | null>(null);
  
  const { socket } = useSocket();
  const { user } = useAuth(); // Get user from auth context
  const userRole = user?.rol?.rol; // Get user's role

  const fetchClientes = async () => {
    try {
      // setLoading(true);
      const data = await ClienteService.getAllClientes();
      setClientes(data);
      // The filter useEffect will handle updating filteredClientes
    } catch (err) {
      setError('Failed to fetch clients.');
      console.error('Error fetching clients:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClientes();

    if (socket) {
      socket.on('clientes_updated', fetchClientes);

      return () => {
        socket.off('clientes_updated', fetchClientes);
      };
    }
  }, [socket]);

  useEffect(() => {
    const lowercasedFilter = searchTerm.toLowerCase();
    const filtered = clientes.filter(
      (cliente) =>
        (cliente?.nombre?.toLowerCase() ?? '').includes(lowercasedFilter) ||
        (cliente?.apellido?.toLowerCase() ?? '').includes(lowercasedFilter) ||
        (cliente?.telefono ?? '').includes(lowercasedFilter)
    );
    setFilteredClientes(filtered);
  }, [searchTerm, clientes]);

  const handleOpenAddModal = () => {
    setClienteToEdit(null);
    setIsClienteModalOpen(true);
  };

  const handleOpenEditModal = (cliente: Cliente) => {
    setClienteToEdit(cliente);
    setIsClienteModalOpen(true);
  };

  const handleCloseClienteModal = () => {
    setIsClienteModalOpen(false);
    setClienteToEdit(null);
  };

  const handleSaveClient = () => {
    // No need to call fetchClientes() here, WebSocket will trigger it
  };

  const handleOpenHistoryModal = async (cliente: Cliente) => {
    setIsHistoryModalOpen(true);
    setHistoryLoading(true);
    setHistoryData({ cliente, reservas: [] });
    try {
      const data = await ClienteService.getReservasByCliente(cliente.id);
      setHistoryData({ cliente, reservas: data });
    } catch (err) {
      setHistoryError('Failed to fetch client reservations.');
      console.error('Error fetching client reservations:', err);
    } finally {
      setHistoryLoading(false);
    }
  };

  const handleCloseHistoryModal = () => {
    setIsHistoryModalOpen(false);
    setHistoryData({ cliente: null, reservas: [] });
    setHistoryError(null);
  };

  if (loading) {
    return <div className="p-4 text-center">Cargando clientes...</div>;
  }

  if (error) {
    return <div className="p-4 text-center text-red-500">Error: {error}</div>;
  }

  return (
    <div className="p-4">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Historial de Clientes</h1>
        {(userRole === 'admin' || userRole === 'recepcionista') && (
          <button onClick={handleOpenAddModal} className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded">
            Agregar Cliente
          </button>
        )}
      </div>

      <div className="mb-4">
        <input
          type="text"
          placeholder="Buscar por nombre, apellido o teléfono..."
          className="w-full px-4 py-2 border rounded-md"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="overflow-x-auto bg-white rounded-lg shadow">
        <table className="min-w-full">
          <thead className="bg-gray-50">
            <tr><th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase">Nombre</th><th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase">Apellido</th><th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase">Email</th><th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase">Teléfono</th><th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase">Reservas</th><th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase">Acciones</th></tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {filteredClientes.map((cliente) => (
              <tr key={cliente.id} className="hover:bg-gray-50"><td className="py-4 px-4 whitespace-nowrap">{cliente.nombre}</td><td className="py-4 px-4 whitespace-nowrap">{cliente.apellido}</td><td className="py-4 px-4 whitespace-nowrap">{cliente.email}</td><td className="py-4 px-4 whitespace-nowrap">{cliente.telefono}</td><td className="py-4 px-4 whitespace-nowrap">{cliente.reservationCount ?? 0}</td><td className="py-4 px-4 whitespace-nowrap text-sm font-medium">
                  <button onClick={() => handleOpenHistoryModal(cliente)} className="text-blue-600 hover:text-blue-900 mr-4">
                    Ver Historial
                  </button>
                  {userRole === 'admin' && (
                    <button onClick={() => handleOpenEditModal(cliente)} className="text-yellow-600 hover:text-yellow-900">
                      Editar
                    </button>
                  )}
                </td></tr>
            ))}
          </tbody>
        </table>
      </div>

      <ClienteModal
        isOpen={isClienteModalOpen}
        onClose={handleCloseClienteModal}
        onSave={handleSaveClient}
        clienteToEdit={clienteToEdit}
      />

      <HistoryModal
        isOpen={isHistoryModalOpen}
        onClose={handleCloseHistoryModal}
        cliente={historyData.cliente}
        reservas={historyData.reservas}
        loading={historyLoading}
        error={historyError}
      />
    </div>
  );
};

export default CustomerHistory;