import React, { useState, useEffect } from 'react';
import ReservaService, { type Reserva } from '../services/reserva.service';
import MesaService, { type Mesa } from '../services/mesa.service';
import { Link } from 'react-router-dom';

const Home: React.FC = () => {
  const [reservas, setReservas] = useState<Reserva[]>([]);
  const [availableMesas, setAvailableMesas] = useState<Mesa[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [selectedTime, setSelectedTime] = useState<string>('19:00'); // Default time
  const [numberOfPeople, setNumberOfPeople] = useState<number>(2); // Default people

  useEffect(() => {
    fetchReservasForDate(selectedDate);
    fetchAvailableMesas(selectedDate, selectedTime, numberOfPeople);
  }, [selectedDate, selectedTime, numberOfPeople]);

  const fetchReservasForDate = async (date: string) => {
    try {
      setLoading(true);
      setError(null);
      // Assuming a backend endpoint to get reservations by date, or filter client-side
      // For now, let's fetch all and filter. Ideally, backend should filter.
      const allReservas = await ReservaService.getAllReservas();
      const filtered = allReservas.filter(reserva => reserva.fecha === date);
      setReservas(filtered);
    } catch (err) {
      setError('Failed to fetch reservations.');
      console.error('Error fetching reservations:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchAvailableMesas = async (date: string, time: string, people: number) => {
    try {
      setError(null);
      const data = await ReservaService.findDisponibilidad(date, time, people);
      setAvailableMesas(data);
    } catch (err) {
      setError('Failed to fetch available mesas.');
      console.error('Error fetching available mesas:', err);
    }
  };

  if (loading) {
    return <div className="p-4 text-center">Loading data...</div>;
  }

  if (error) {
    return <div className="p-4 text-center text-red-500">Error: {error}</div>;
  }

  return (
    <div className="p-4">
      <h1 className="text-3xl font-bold mb-6 text-gray-800">Página Principal (Home)</h1>

      <div className="bg-white shadow-md rounded-lg p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4">Seleccionar Fecha y Hora para Disponibilidad</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div>
            <label htmlFor="date" className="block text-sm font-medium text-gray-700">Fecha</label>
            <input
              type="date"
              id="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
            />
          </div>
          <div>
            <label htmlFor="time" className="block text-sm font-medium text-gray-700">Hora</label>
            <input
              type="time"
              id="time"
              value={selectedTime}
              onChange={(e) => setSelectedTime(e.target.value)}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
            />
          </div>
          <div>
            <label htmlFor="people" className="block text-sm font-medium text-gray-700">Número de Personas</label>
            <input
              type="number"
              id="people"
              value={numberOfPeople}
              onChange={(e) => setNumberOfPeople(parseInt(e.target.value))}
              min="1"
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
            />
          </div>
        </div>
        <Link to="/reserve" className="bg-green-500 hover:bg-green-700 text-white font-bold py-2 px-4 rounded">
          Ir al Formulario de Reserva
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white shadow-md rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4">Reservas para {selectedDate}</h2>
          {reservas.length === 0 ? (
            <p className="text-gray-600">No hay reservas para esta fecha.</p>
          ) : (
            <ul className="divide-y divide-gray-200">
              {reservas.map((reserva) => (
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
          <h2 className="text-xl font-semibold mb-4">Mesas Disponibles</h2>
          {availableMesas.length === 0 ? (
            <p className="text-gray-600">No hay mesas disponibles para los criterios seleccionados.</p>
          ) : (
            <ul className="divide-y divide-gray-200">
              {availableMesas.map((mesa) => (
                <li key={mesa.id} className="py-3">
                  <p className="text-lg font-medium text-gray-900">Mesa {mesa.numero}</p>
                  <p className="text-sm text-gray-600">Capacidad: {mesa.capacidad}</p>
                  <p className="text-sm text-gray-600">Ubicación: {mesa.ubicacion}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};

export default Home;