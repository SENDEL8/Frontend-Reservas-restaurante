import React, { useState, useEffect } from 'react';
import ClienteService, { type Cliente } from '../services/cliente.service';
import { type Reserva } from '../services/reserva.service'; // Assuming Reserva interface is defined here or will be

const CustomerHistory: React.FC = () => {
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [filteredClientes, setFilteredClientes] = useState<Cliente[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedCliente, setSelectedCliente] = useState<Cliente | null>(null);
  const [clienteReservas, setClienteReservas] = useState<Reserva[]>([]);
  const [loadingReservas, setLoadingReservas] = useState<boolean>(false);
  const [errorReservas, setErrorReservas] = useState<string | null>(null);

  useEffect(() => {
    fetchClientes();
  }, []);

  useEffect(() => {
    const lowercasedFilter = searchTerm.toLowerCase();
    const filtered = clientes.filter(
      (cliente) =>
        cliente.nombre.toLowerCase().includes(lowercasedFilter) ||
        cliente.apellido.toLowerCase().includes(lowercasedFilter) ||
        cliente.telefono.includes(lowercasedFilter)
    );
    setFilteredClientes(filtered);
  }, [searchTerm, clientes]);

  const fetchClientes = async () => {
    try {
      setLoading(true);
      const data = await ClienteService.getAllClientes();
      setClientes(data);
      setFilteredClientes(data);
    } catch (err) {
      setError('Failed to fetch clients.');
      console.error('Error fetching clients:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchClienteReservas = async (clienteId: number) => {
    try {
      setLoadingReservas(true);
      setErrorReservas(null);
      const data = await ClienteService.getReservasByCliente(clienteId);
      setClienteReservas(data);
    } catch (err) {
      setErrorReservas('Failed to fetch client reservations.');
      console.error('Error fetching client reservations:', err);
    } finally {
      setLoadingReservas(false);
    }
  };

  const handleSelectCliente = (cliente: Cliente) => {
    setSelectedCliente(cliente);
    fetchClienteReservas(cliente.id);
  };

  if (loading) {
    return <div className="p-4 text-center">Loading clients...</div>;
  }

  if (error) {
    return <div className="p-4 text-center text-red-500">Error: {error}</div>;
  }

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Historial de Clientes</h1>

      <div className="mb-4">
        <input
          type="text"
          placeholder="Buscar por nombre o teléfono..."
          className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-1 focus:ring-blue-600"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <h2 className="text-xl font-semibold mb-2">Lista de Clientes</h2>
          <div className="bg-white shadow overflow-hidden sm:rounded-md">
            <ul className="divide-y divide-gray-200">
              {filteredClientes.length === 0 ? (
                <li className="p-4 text-gray-500">No clients found.</li>
              ) : (
                filteredClientes.map((cliente) => (
                  <li
                    key={cliente.id}
                    className="px-4 py-4 flex items-center justify-between hover:bg-gray-50 cursor-pointer"
                    onClick={() => handleSelectCliente(cliente)}
                  >
                    <div className="flex-1">
                      <p className="text-sm font-medium text-blue-600">{cliente.nombre} {cliente.apellido}</p>
                      <p className="text-sm text-gray-500">{cliente.email}</p>
                      <p className="text-sm text-gray-500">{cliente.telefono}</p>
                    </div>
                    {selectedCliente?.id === cliente.id && (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        Selected
                      </span>
                    )}
                  </li>
                ))
              )}
            </ul>
          </div>
        </div>

        {selectedCliente && (
          <div>
            <h2 className="text-xl font-semibold mb-2">Historial de Reservas para {selectedCliente.nombre}</h2>
            {loadingReservas ? (
              <div className="p-4 text-center">Loading reservations...</div>
            ) : errorReservas ? (
              <div className="p-4 text-center text-red-500">Error: {errorReservas}</div>
            ) : clienteReservas.length === 0 ? (
              <div className="p-4 text-gray-500">No reservations found for this client.</div>
            ) : (
              <div className="bg-white shadow overflow-hidden sm:rounded-md">
                <ul className="divide-y divide-gray-200">
                  {clienteReservas.map((reserva) => (
                    <li key={reserva.id} className="px-4 py-4">
                      <p className="text-sm font-medium text-gray-900">Fecha: {new Date(reserva.fecha).toLocaleDateString()}</p>
                      <p className="text-sm text-gray-500">Hora: {reserva.hora}</p>
                      <p className="text-sm text-gray-500">Personas: {reserva.numeroPersonas}</p>
                      <p className="text-sm text-gray-500">Mesa: {reserva.mesa?.numero || 'N/A'}</p>
                      <p className="text-sm text-gray-500">Estado: {reserva.estado}</p>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default CustomerHistory;