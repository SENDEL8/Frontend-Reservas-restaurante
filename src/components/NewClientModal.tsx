import React, { useState } from 'react';
import ClienteService, { type CreateClienteDto, type Cliente } from '../services/cliente.service';

interface NewClientModalProps {
  isOpen: boolean;
  onClose: () => void;
  onClientCreated: (newClient: Cliente) => void;
}

const NewClientModal: React.FC<NewClientModalProps> = ({ isOpen, onClose, onClientCreated }) => {
  const [nombre, setNombre] = useState('');
  const [apellido, setApellido] = useState('');
  const [telefono, setTelefono] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const newClientData: CreateClienteDto = { nombre, apellido, telefono, email };

    try {
      const createdClient = await ClienteService.createCliente(newClientData);
      onClientCreated(createdClient);
      onClose(); // Close modal on success
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create client.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-md">
        <h2 className="text-xl font-bold mb-4">Registrar Nuevo Cliente</h2>
        {error && <div className="bg-red-100 text-red-700 p-3 rounded mb-4">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label htmlFor="newClienteNombre" className="block text-sm font-medium text-gray-700">Nombre</label>
              <input
                type="text"
                id="newClienteNombre"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"
                required
              />
            </div>
            <div>
              <label htmlFor="newClienteApellido" className="block text-sm font-medium text-gray-700">Apellido</label>
              <input
                type="text"
                id="newClienteApellido"
                value={apellido}
                onChange={(e) => setApellido(e.target.value)}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"
                required
              />
            </div>
          </div>
          <div className="mb-4">
            <label htmlFor="newClienteTelefono" className="block text-sm font-medium text-gray-700">Teléfono</label>
            <input
              type="text"
              id="newClienteTelefono"
              value={telefono}
              onChange={(e) => setTelefono(e.target.value)}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"
              required
            />
          </div>
          <div className="mb-4">
            <label htmlFor="newClienteEmail" className="block text-sm font-medium text-gray-700">Email</label>
            <input
              type="email"
              id="newClienteEmail"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"
              required
            />
          </div>
          <div className="flex justify-end space-x-2">
            <button
              type="button"
              onClick={onClose}
              className="bg-gray-500 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded"
              disabled={loading}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
              disabled={loading}
            >
              {loading ? 'Guardando...' : 'Guardar Cliente'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default NewClientModal;
