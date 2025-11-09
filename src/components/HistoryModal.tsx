import React from 'react';
import { type Reserva } from '../services/reserva.service';
import { type Cliente } from '../services/cliente.service';

interface HistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  cliente: Cliente | null;
  reservas: Reserva[];
  loading: boolean;
  error: string | null;
}

const HistoryModal: React.FC<HistoryModalProps> = ({ isOpen, onClose, cliente, reservas, loading, error }) => {
  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-2xl">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">Historial de {cliente?.nombre} {cliente?.apellido}</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-800">&times;</button>
        </div>
        <div>
          {loading ? (
            <div className="p-4 text-center">Cargando historial...</div>
          ) : error ? (
            <div className="p-4 text-center text-red-500">Error: {error}</div>
          ) : reservas.length === 0 ? (
            <div className="p-4 text-gray-500">No se encontraron reservas para este cliente.</div>
          ) : (
            <div className="overflow-y-auto max-h-96">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Fecha</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Hora</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Mesa</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Personas</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Estado</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {reservas.map((reserva) => (
                    <tr key={reserva.id}>
                      <td className="px-6 py-4 whitespace-nowrap">{new Date(reserva.fecha).toLocaleDateString()}</td>
                      <td className="px-6 py-4 whitespace-nowrap">{reserva.horaInicio}</td>
                      <td className="px-6 py-4 whitespace-nowrap">{reserva.mesa?.numero || 'N/A'}</td>
                      <td className="px-6 py-4 whitespace-nowrap">{reserva.personas}</td>
                      <td className="px-6 py-4 whitespace-nowrap">{reserva.estado}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default HistoryModal;
