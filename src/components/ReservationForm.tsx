import React, { useState, useEffect } from 'react';
import ReservaService, { type CreateReservaDto } from '../services/reserva.service';
import MesaService, { type Mesa } from '../services/mesa.service';
import ClienteService, { type Cliente, type CreateClienteDto } from '../services/cliente.service';
import { useNavigate } from 'react-router-dom';

const ReservationForm: React.FC = () => {
  const navigate = useNavigate();
  const [fecha, setFecha] = useState<string>(new Date().toISOString().split('T')[0]);
  const [hora, setHora] = useState<string>('19:00');
  const [numeroPersonas, setNumeroPersonas] = useState<number>(2);
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [selectedClienteId, setSelectedClienteId] = useState<number | null>(null);
  const [newClienteNombre, setNewClienteNombre] = useState<string>('');
  const [newClienteApellido, setNewClienteApellido] = useState<string>('');
  const [newClienteTelefono, setNewClienteTelefono] = useState<string>('');
  const [newClienteEmail, setNewClienteEmail] = useState<string>('');
  const [availableMesas, setAvailableMesas] = useState<Mesa[]>([]);
  const [selectedMesaId, setSelectedMesaId] = useState<number | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    fetchClientes();
  }, []);

  useEffect(() => {
    if (fecha && hora && numeroPersonas > 0) {
      fetchAvailableMesas();
    }
  }, [fecha, hora, numeroPersonas]);

  const fetchClientes = async () => {
    try {
      const data = await ClienteService.getAllClientes();
      setClientes(data);
    } catch (err) {
      console.error('Error fetching clients:', err);
      setError('Failed to load clients.');
    }
  };

  const fetchAvailableMesas = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await ReservaService.findDisponibilidad(fecha, hora, numeroPersonas);
      setAvailableMesas(data);
      setSelectedMesaId(data.length > 0 ? data[0].id : null); // Auto-select first available
    } catch (err) {
      console.error('Error fetching available mesas:', err);
      setError('Failed to load available tables.');
      setAvailableMesas([]);
      setSelectedMesaId(null);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateReservation = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    let finalClienteId = selectedClienteId;

    try {
      // If a new client is being created
      if (!selectedClienteId && newClienteNombre && newClienteApellido && newClienteTelefono && newClienteEmail) {
        const newClientData: CreateClienteDto = {
          nombre: newClienteNombre,
          apellido: newClienteApellido,
          telefono: newClienteTelefono,
          email: newClienteEmail,
        };
        const createdClient = await ClienteService.createCliente(newClientData);
        finalClienteId = createdClient.id;
      } else if (!selectedClienteId) {
        setError('Please select an existing client or fill in all new client details.');
        setLoading(false);
        return;
      }

      if (!selectedMesaId) {
        setError('Please select an available table.');
        setLoading(false);
        return;
      }

      const createReservaDto: CreateReservaDto = {
        fecha,
        hora,
        numeroPersonas,
        clienteId: finalClienteId!,
        mesaId: selectedMesaId,
      };

      await ReservaService.createReserva(createReservaDto);
      setSuccess('Reservation created successfully!');
      navigate('/dashboard'); // Redirect to dashboard or home
    } catch (err: any) {
      console.error('Error creating reservation:', err);
      setError(err.response?.data?.message || 'Failed to create reservation. Please check details.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4">
      <h1 className="text-3xl font-bold mb-6 text-gray-800">Formulario de Reserva</h1>

      <form onSubmit={handleCreateReservation} className="bg-white shadow-md rounded-lg p-6">
        {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4">{error}</div>}
        {success && <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded relative mb-4">{success}</div>}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label htmlFor="fecha" className="block text-sm font-medium text-gray-700">Fecha</label>
            <input
              type="date"
              id="fecha"
              value={fecha}
              onChange={(e) => setFecha(e.target.value)}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
              required
            />
          </div>
          <div>
            <label htmlFor="hora" className="block text-sm font-medium text-gray-700">Hora</label>
            <input
              type="time"
              id="hora"
              value={hora}
              onChange={(e) => setHora(e.target.value)}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
              required
            />
          </div>
        </div>

        <div className="mb-4">
          <label htmlFor="numeroPersonas" className="block text-sm font-medium text-gray-700">Número de Personas</label>
          <input
            type="number"
            id="numeroPersonas"
            value={numeroPersonas}
            onChange={(e) => setNumeroPersonas(parseInt(e.target.value))}
            min="1"
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
            required
          />
        </div>

        <h2 className="text-xl font-semibold mb-3 mt-6">Información del Cliente</h2>
        <div className="mb-4">
          <label htmlFor="selectedCliente" className="block text-sm font-medium text-gray-700">Cliente Existente</label>
          <select
            id="selectedCliente"
            value={selectedClienteId || ''}
            onChange={(e) => setSelectedClienteId(parseInt(e.target.value))}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
          >
            <option value="">-- Seleccionar Cliente --</option>
            {clientes.map((cliente) => (
              <option key={cliente.id} value={cliente.id}>
                {cliente.nombre} {cliente.apellido} ({cliente.email})
              </option>
            ))}
          </select>
        </div>

        {!selectedClienteId && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label htmlFor="newClienteNombre" className="block text-sm font-medium text-gray-700">Nuevo Cliente - Nombre</label>
              <input
                type="text"
                id="newClienteNombre"
                value={newClienteNombre}
                onChange={(e) => setNewClienteNombre(e.target.value)}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
              />
            </div>
            <div>
              <label htmlFor="newClienteApellido" className="block text-sm font-medium text-gray-700">Nuevo Cliente - Apellido</label>
              <input
                type="text"
                id="newClienteApellido"
                value={newClienteApellido}
                onChange={(e) => setNewClienteApellido(e.target.value)}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
              />
            </div>
            <div>
              <label htmlFor="newClienteTelefono" className="block text-sm font-medium text-gray-700">Nuevo Cliente - Teléfono</label>
              <input
                type="text"
                id="newClienteTelefono"
                value={newClienteTelefono}
                onChange={(e) => setNewClienteTelefono(e.target.value)}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
              />
            </div>
            <div>
              <label htmlFor="newClienteEmail" className="block text-sm font-medium text-gray-700">Nuevo Cliente - Email</label>
              <input
                type="email"
                id="newClienteEmail"
                value={newClienteEmail}
                onChange={(e) => setNewClienteEmail(e.target.value)}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
              />
            </div>
          </div>
        )}

        <h2 className="text-xl font-semibold mb-3 mt-6">Seleccionar Mesa</h2>
        <div className="mb-4">
          <label htmlFor="selectedMesa" className="block text-sm font-medium text-gray-700">Mesas Disponibles</label>
          <select
            id="selectedMesa"
            value={selectedMesaId || ''}
            onChange={(e) => setSelectedMesaId(parseInt(e.target.value))}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
            required
          >
            <option value="">-- Seleccionar Mesa --</option>
            {availableMesas.map((mesa) => (
              <option key={mesa.id} value={mesa.id}>
                Mesa {mesa.numero} (Capacidad: {mesa.capacidad}, Ubicación: {mesa.ubicacion})
              </option>
            ))}
          </select>
          {availableMesas.length === 0 && !loading && <p className="text-red-500 text-sm mt-2">No hay mesas disponibles para los criterios seleccionados.</p>}
        </div>

        <button
          type="submit"
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50"
          disabled={loading}
        >
          {loading ? 'Creando Reserva...' : 'Confirmar Reserva'}
        </button>
      </form>
    </div>
  );
};

export default ReservationForm;