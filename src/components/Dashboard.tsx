import React, { useState, useEffect } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import ReservaService from '../services/reserva.service';
import { type EventSourceInput } from '@fullcalendar/core';
import { useSocket } from '../context/SocketContext';

const Dashboard: React.FC = () => {
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [events, setEvents] = useState<EventSourceInput>([]);
  const { socket } = useSocket();

  const fetchReservas = async () => {
    try {
      // Keep loading true only on initial fetch
      // setLoading(true); 
      const reservas = await ReservaService.getAllReservas();
      
      const formattedEvents = reservas.map(reserva => ({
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
      
      setEvents(formattedEvents);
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

  if (loading) {
    return <div className="p-4 text-center">Cargando Calendario de Reservas...</div>;
  }

  if (error) {
    return <div className="p-4 text-center text-red-500">Error: {error}</div>;
  }

  return (
    <div className="p-4 bg-white shadow-md rounded-lg">
      <h1 className="text-3xl font-bold mb-6 text-gray-800">Calendario de Reservas</h1>
      <div className="calendar-container">
        <FullCalendar
          plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
          initialView="timeGridWeek"
          headerToolbar={{
            left: 'prev,next today',
            center: 'title',
            right: 'dayGridMonth,timeGridWeek,timeGridDay'
          }}
          events={events}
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
      <style>{`
        .fc-header-toolbar {
          margin-bottom: 1.5rem;
        }
        .fc-button {
          background-color: #3b82f6 !important;
          border-color: #3b82f6 !important;
          color: white !important;
        }
        .fc-button:hover {
          background-color: #2563eb !important;
        }
        .fc-event {
          cursor: pointer;
        }
        .fc-event-main {
          padding: 4px;
        }
        .fc-daygrid-event {
          white-space: normal;
        }
      `}</style>
    </div>
  );
};

export default Dashboard;