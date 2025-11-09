import React, { useState, useEffect } from 'react';
import ReservaService, { type Reserva } from '../services/reserva.service';
import MesaService, { type Mesa } from '../services/mesa.service';
import ClienteService, { type Cliente } from '../services/cliente.service';

const Dashboard: React.FC = () => {
  const [reservasDelDia, setReservasDelDia] = useState<Reserva[]>([]);
  const [mesasStatus, setMesasStatus] = useState<Mesa[]>([]);
  const [clientes, setClientes] = useState<Cliente[]>([]); // For frequent clients, for now all clients
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);

      const [reservas, mesas, allClients] = await Promise.all([
        ReservaService.getReservasDelDia(),
        MesaService.getMesasStatus(),
        ClienteService.getAllClientes(),
      ]);

      setReservasDelDia(reservas);
      setMesasStatus(mesas);
      setClientes(allClients); // For now, just show all clients

    } catch (err) {
      setError('Failed to fetch dashboard data.');
      console.error('Error fetching dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  const totalReservasHoy = reservasDelDia.length;
  const mesasOcupadas = mesasStatus.filter(mesa => !mesa.disponible).length;
  const mesasDisponibles = mesasStatus.filter(mesa => mesa.disponible).length;
  const totalMesas = mesasStatus.length;

  if (loading) {
    return <div className="p-4 text-center">Cargando Dashboard...</div>;
  }

  if (error) {
    return <div className="p-4 text-center text-red-500">Error: {error}</div>;
  }

  return (
    <div className="p-4">
      <h1 className="text-3xl font-bold mb-6 text-gray-800">Dashboard del Restaurante</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white shadow-md rounded-lg p-6 text-center">
          <h2 className="text-xl font-semibold text-gray-700 mb-2">Reservas Hoy</h2>
          <p className="text-5xl font-bold text-blue-600">{totalReservasHoy}</p>
        </div>
        <div className="bg-white shadow-md rounded-lg p-6 text-center">
          <h2 className="text-xl font-semibold text-gray-700 mb-2">Mesas Ocupadas</h2>
          <p className="text-5xl font-bold text-red-600">{mesasOcupadas}</p>
        </div>
        <div className="bg-white shadow-md rounded-lg p-6 text-center">
          <h2 className="text-xl font-semibold text-gray-700 mb-2">Mesas Disponibles</h2>
          <p className="text-5xl font-bold text-green-600">{mesasDisponibles}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white shadow-md rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4 text-gray-700">Reservas del Día</h2>
          {reservasDelDia.length === 0 ? (
            <p className="text-gray-600">No hay reservas para hoy.</p>
          ) : (
            <ul className="divide-y divide-gray-200">
              {reservasDelDia.map((reserva) => (
                <li key={reserva.id} className="py-3">
                  <p className="text-lg font-medium text-gray-900">Hora: {reserva.hora}</p>
                  <p className="text-sm text-gray-600">Cliente: {reserva.cliente?.nombre} {reserva.cliente?.apellido}</p>
                  <p className="text-sm text-gray-600">Mesa: {reserva.mesa?.numero} (Capacidad: {reserva.mesa?.capacidad})</p>
                  <p className="text-sm text-gray-600">Personas: {reserva.numeroPersonas}</p>
                  <p className="text-sm text-gray-600">Estado: {reserva.estado}</p>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="bg-white shadow-md rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4 text-gray-700">Clientes (Todos)</h2>
          {clientes.length === 0 ? (
            <p className="text-gray-600">No hay clientes registrados.</p>
          ) : (
            <ul className="divide-y divide-gray-200">
              {clientes.map((cliente) => (
                <li key={cliente.id} className="py-3">
                  <p className="text-lg font-medium text-gray-900">{cliente.nombre} {cliente.apellido}</p>
                  <p className="text-sm text-gray-600">Email: {cliente.email}</p>
                  <p className="text-sm text-gray-600">Teléfono: {cliente.telefono}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;