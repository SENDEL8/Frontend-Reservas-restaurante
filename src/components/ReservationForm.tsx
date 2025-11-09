import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import ReservaService, { type CreateReservaDto } from '../services/reserva.service';
import { type Mesa } from '../services/mesa.service';
import ClienteService, { type Cliente } from '../services/cliente.service';
import NewClientModal from './NewClientModal';

const ReservationForm: React.FC = () => {
  const navigate = useNavigate();
  const [fecha, setFecha] = useState<string>(new Date().toISOString().split('T')[0]);
  const [horaInicio, setHoraInicio] = useState<string>('19:00');
  const [numeroPersonas, setNumeroPersonas] = useState<number>(2);
  
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [selectedCliente, setSelectedCliente] = useState<Cliente | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredClientes, setFilteredClientes] = useState<Cliente[]>([]);
  const [isClientListVisible, setIsClientListVisible] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [availableMesas, setAvailableMesas] = useState<Mesa[]>([]);
  const [selectedMesaId, setSelectedMesaId] = useState<number | null>(null);

  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    fetchClientes();
  }, []);

  useEffect(() => {
    if (fecha && horaInicio && numeroPersonas > 0) {
      fetchAvailableMesas();
    }
  }, [fecha, horaInicio, numeroPersonas]);

  useEffect(() => {
    if (searchTerm) {
      const lowercasedFilter = searchTerm.toLowerCase();
      const filtered = clientes.filter(
        (cliente) =>
          (cliente?.nombre?.toLowerCase() ?? '').includes(lowercasedFilter) ||
          (cliente?.apellido?.toLowerCase() ?? '').includes(lowercasedFilter) ||
          (cliente?.telefono ?? '').includes(lowercasedFilter)
      );
      setFilteredClientes(filtered);
    } else {
      setFilteredClientes([]);
    }
  }, [searchTerm, clientes]);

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
      const data = await ReservaService.findDisponibilidad(fecha, horaInicio, numeroPersonas);
      setAvailableMesas(data);
      setSelectedMesaId(data.length > 0 ? data[0].id : null);
    } catch (err) {
      console.error('Error fetching available mesas:', err);
      setError('Failed to load available tables.');
      setAvailableMesas([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectCliente = (cliente: Cliente) => {
    setSelectedCliente(cliente);
    setSearchTerm(`${cliente.nombre} ${cliente.apellido}`);
    setIsClientListVisible(false);
  };

  const handleClientCreated = (newClient: Cliente) => {
    setClientes(prev => [...prev, newClient]);
    handleSelectCliente(newClient);
  };

  const handleCreateReservation = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedCliente) {
      setError('Por favor, busca y selecciona un cliente o registra uno nuevo.');
      return;
    }
    if (!selectedMesaId) {
      setError('No hay una mesa seleccionada. Verifica la disponibilidad.');
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      // Calculate horaFin (assuming a 2-hour duration)
      const [hours, minutes] = horaInicio.split(':').map(Number);
      const endDate = new Date();
      endDate.setHours(hours + 2, minutes, 0, 0);
      const horaFin = endDate.toTimeString().slice(0, 5);

      const createReservaDto: CreateReservaDto = {
        fecha,
        horaInicio,
        horaFin,
        personas: numeroPersonas,
        clienteId: selectedCliente.id,
        mesaId: selectedMesaId,
      };

      await ReservaService.createReserva(createReservaDto);
      setSuccess('Reserva creada con éxito!');
      setTimeout(() => navigate('/dashboard'), 1500);
    } catch (err: any) {
      console.error('Error creating reservation:', err);
      setError(err.response?.data?.message || 'Fallo al crear la reserva.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-6 text-gray-800">Formulario de Reserva</h1>

      <form onSubmit={handleCreateReservation} className="bg-white shadow-md rounded-lg p-6">
        {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4">{error}</div>}
        {success && <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded relative mb-4">{success}</div>}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-4">
          <div>
            <label htmlFor="fecha" className="block text-sm font-medium text-gray-700">Fecha</label>
            <input
              type="date"
              id="fecha"
              value={fecha}
              onChange={(e) => setFecha(e.target.value)}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
              required
            />
          </div>
          <div>
            <label htmlFor="horaInicio" className="block text-sm font-medium text-gray-700">Hora de Inicio</label>
            <input
              type="time"
              id="horaInicio"
              value={horaInicio}
              onChange={(e) => setHoraInicio(e.target.value)}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
              required
            />
          </div>
        </div>

        <div className="mb-6">
          <label htmlFor="numeroPersonas" className="block text-sm font-medium text-gray-700">Número de Personas</label>
          <input
            type="number"
            id="numeroPersonas"
            value={numeroPersonas}
            onChange={(e) => setNumeroPersonas(parseInt(e.target.value))}
            min="1"
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
            required
          />
        </div>

        <h2 className="text-xl font-semibold mb-3 mt-6 border-t pt-4">Información del Cliente</h2>
        <div className="relative mb-4">
          <label htmlFor="searchCliente" className="block text-sm font-medium text-gray-700">Buscar Cliente Existente</label>
          <input
            type="text"
            id="searchCliente"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setIsClientListVisible(true);
              if (selectedCliente) setSelectedCliente(null);
            }}
            onBlur={() => setTimeout(() => setIsClientListVisible(false), 150)}
            onFocus={() => setIsClientListVisible(true)}
            placeholder="Buscar por nombre, apellido o teléfono..."
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
            autoComplete="off"
          />
          {isClientListVisible && searchTerm && (
            <ul className="absolute z-10 w-full bg-white border border-gray-300 rounded-md mt-1 max-h-60 overflow-y-auto shadow-lg">
              {filteredClientes.length > 0 ? filteredClientes.map(cliente => (
                <li
                  key={cliente.id}
                  onMouseDown={() => handleSelectCliente(cliente)}
                  className="p-3 hover:bg-blue-100 cursor-pointer"
                >
                  {cliente.nombre} {cliente.apellido} ({cliente.telefono})
                </li>
              )) : <li className="p-3 text-gray-500">No se encontraron clientes.</li>}
            </ul>
          )}
        </div>

        <div className="mb-6">
          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-4 rounded transition-colors duration-200"
          >
            Registrar Nuevo Cliente
          </button>
        </div>

        <h2 className="text-xl font-semibold mb-3 mt-6 border-t pt-4">Seleccionar Mesa</h2>
        <div className="mb-4">
          <label htmlFor="selectedMesa" className="block text-sm font-medium text-gray-700">Mesas Disponibles</label>
          <select
            id="selectedMesa"
            value={selectedMesaId || ''}
            onChange={(e) => setSelectedMesaId(parseInt(e.target.value))}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
            required
            disabled={availableMesas.length === 0}
          >
            {availableMesas.length > 0 ? (
              availableMesas.map((mesa) => (
                <option key={mesa.id} value={mesa.id}>
                  Mesa {mesa.numero} (Capacidad: {mesa.capacidad}, Ubicación: {mesa.ubicacion})
                </option>
              ))
            ) : (
              <option value="" disabled>No hay mesas disponibles para los criterios seleccionados.</option>
            )}
          </select>
          {availableMesas.length === 0 && !loading && <p className="text-red-500 text-sm mt-2">No hay mesas disponibles para la fecha, hora y número de personas seleccionados.</p>}
        </div>

        <button
          type="submit"
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors duration-200"
          disabled={loading}
        >
          {loading ? 'Creando Reserva...' : 'Confirmar Reserva'}
        </button>
      </form>

      <NewClientModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onClientCreated={handleClientCreated}
      />
    </div>
  );
};

export default ReservationForm;