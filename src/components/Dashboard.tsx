import React, { useState, useEffect, useMemo } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import ReservaService, { type Reserva, type ReservaEstado } from '../services/reserva.service';
import { type EventSourceInput } from '@fullcalendar/core';
import { useSocket } from '../context/SocketContext';

type View = 'calendar' | 'list';

const getReservaStatusBadge = (estado: ReservaEstado) => {
  const baseClasses = 'px-2 inline-flex text-xs leading-5 font-semibold rounded-full';
  switch (estado) {
    case 'pendiente':
      return `${baseClasses} bg-yellow-100 text-yellow-800`;
    case 'confirmada':
      return `${baseClasses} bg-blue-100 text-blue-800`;
    case 'en_curso':
      return `${baseClasses} bg-green-100 text-green-800`;
    case 'completada':
      return `${baseClasses} bg-gray-100 text-gray-800`;
    case 'cancelada':
      return `${baseClasses} bg-red-100 text-red-800`;
    default:
      return `${baseClasses} bg-gray-200 text-gray-800`;
  }
};

const Dashboard: React.FC = () => {
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [activeView, setActiveView] = useState<View>('calendar');
  
  // Data states
  const [rawReservas, setRawReservas] = useState<Reserva[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  const { socket } = useSocket();

  const fetchReservas = async () => {
    try {
      const reservas = await ReservaService.getAllReservas();
      setRawReservas(reservas);
    } catch (err) {
      setError('Failed to fetch reservations.');
      console.error('Error fetching reservations:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReservas();

    if (socket) {
      socket.on('reservas_updated', fetchReservas);
      return () => {
        socket.off('reservas_updated', fetchReservas);
      };
    }
  }, [socket]);

  const calendarEvents = useMemo((): EventSourceInput => {
    return rawReservas.map(reserva => ({
      id: reserva.id.toString(),
      title: `Mesa ${reserva.mesa?.numero || 'N/A'}: ${reserva.cliente?.nombre || 'Cliente'}`,
      start: `${reserva.fecha}T${reserva.horaInicio}`,
      end: `${reserva.fecha}T${reserva.horaFin}`,
      extendedProps: {
        cliente: `${reserva.cliente?.nombre || ''} ${reserva.cliente?.apellido || ''}`,
        personas: reserva.personas,
        mesa: reserva.mesa?.numero || 'N/A',
        estado: reserva.estado,
      }
    }));
  }, [rawReservas]);

  const filteredReservas = useMemo(() => {
    const lowercasedFilter = searchTerm.toLowerCase();
    return rawReservas.filter(reserva => 
      (reserva.cliente?.nombre?.toLowerCase() ?? '').includes(lowercasedFilter) ||
      (reserva.cliente?.apellido?.toLowerCase() ?? '').includes(lowercasedFilter)
    );
  }, [rawReservas, searchTerm]);

  const handleConfirmReserva = async (id: number) => {
    try {
      await ReservaService.confirmarReserva(id);
      // WebSocket will trigger fetchReservas
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to confirm reservation.');
      console.error('Error confirming reservation:', err);
    }
  };

  const handleCancelReserva = async (id: number) => {
    try {
      await ReservaService.cancelarReserva(id);
      // WebSocket will trigger fetchReservas
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to cancel reservation.');
      console.error('Error canceling reservation:', err);
    }
  };

  const renderListView = () => (
    <div>
      <div className="mb-4">
        <input
          type="text"
          placeholder="Buscar por nombre de cliente..."
          className="w-full px-4 py-2 border rounded-md"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full bg-white">
          <thead className="bg-gray-50">
            <tr>
              <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase">Fecha</th>
              <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase">Hora</th>
              <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase">Cliente</th>
              <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase">Mesa</th>
              <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase">Personas</th>
              <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase">Estado</th>
              <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {filteredReservas.map(reserva => (
              <tr key={reserva.id} className="hover:bg-gray-50">
                <td className="py-4 px-4 whitespace-nowrap">{new Date(reserva.fecha).toLocaleDateString()}</td>
                <td className="py-4 px-4 whitespace-nowrap">{reserva.horaInicio} - {reserva.horaFin}</td>
                <td className="py-4 px-4 whitespace-nowrap">{reserva.cliente?.nombre} {reserva.cliente?.apellido}</td>
                <td className="py-4 px-4 whitespace-nowrap">{reserva.mesa?.numero}</td>
                <td className="py-4 px-4 whitespace-nowrap">{reserva.personas}</td>
                <td className="py-4 px-4 whitespace-nowrap">
                  <span className={getReservaStatusBadge(reserva.estado)}>
                    {reserva.estado.charAt(0).toUpperCase() + reserva.estado.slice(1)}
                  </span>
                </td>
                <td className="py-4 px-4 whitespace-nowrap text-sm font-medium">
                  {reserva.estado === 'pendiente' && (
                    <>
                      <button onClick={() => handleConfirmReserva(reserva.id)} className="text-green-600 hover:text-green-900 mr-3">
                        Confirmar
                      </button>
                      <button onClick={() => handleCancelReserva(reserva.id)} className="text-red-600 hover:text-red-900">
                        Cancelar
                      </button>
                    </>
                  )}
                  {(reserva.estado === 'confirmada' || reserva.estado === 'en_curso') && (
                    <button onClick={() => handleCancelReserva(reserva.id)} className="text-red-600 hover:text-red-900">
                      Cancelar
                    </button>
                  )}
                  {(reserva.estado === 'completada' || reserva.estado === 'cancelada') && (
                    <span className="text-gray-500">No hay acciones</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderCalendarView = () => (
    <div className="calendar-container">
      <FullCalendar
        plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
        initialView="timeGridWeek"
        headerToolbar={{
          left: 'prev,next today',
          center: 'title',
          right: 'dayGridMonth,timeGridWeek,timeGridDay'
        }}
        events={calendarEvents}
        height="auto"
        locale="es"
        slotMinTime="09:00:00"
        slotMaxTime="23:00:00"
        eventContent={(arg) => (
          <div className="p-1">
            <b>{arg.timeText}</b>
            <p className="text-sm truncate">{arg.event.title}</p>
          </div>
        )}
      />
    </div>
  );

  if (loading) {
    return <div className="p-4 text-center">Cargando Dashboard...</div>;
  }

  if (error) {
    return <div className="p-4 text-center text-red-500">Error: {error}</div>;
  }

  const tabBaseStyle = "px-4 py-2 font-medium text-sm rounded-md";
  const activeTabStyle = "bg-blue-600 text-white";
  const inactiveTabStyle = "text-gray-600 hover:bg-blue-100";

  return (
    <div className="p-4 bg-white shadow-md rounded-lg">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Dashboard</h1>
        <div className="flex space-x-2 p-1 bg-gray-200 rounded-lg">
          <button onClick={() => setActiveView('calendar')} className={`${tabBaseStyle} ${activeView === 'calendar' ? activeTabStyle : inactiveTabStyle}`}>
            Calendario
          </button>
          <button onClick={() => setActiveView('list')} className={`${tabBaseStyle} ${activeView === 'list' ? activeTabStyle : inactiveTabStyle}`}>
            Lista
          </button>
        </div>
      </div>
      
      {activeView === 'calendar' ? renderCalendarView() : renderListView()}

      <style>{`
        .fc-header-toolbar { margin-bottom: 1.5rem; }
        .fc-button { background-color: #3b82f6 !important; border-color: #3b82f6 !important; color: white !important; }
        .fc-button:hover { background-color: #2563eb !important; }
        .fc-event { cursor: pointer; }
        .fc-event-main { padding: 4px; }
        .fc-daygrid-event { white-space: normal; }
      `}</style>
    </div>
  );
};

export default Dashboard;