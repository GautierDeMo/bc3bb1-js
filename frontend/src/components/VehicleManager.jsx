import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { fetchVehicles, createVehicle, updateVehicle, deleteVehicle } from '../api/vehicles';
import { fetchClients } from '../api/clients';
import VehicleForm from './VehicleForm';
import VehicleTable from './VehicleTable';

const NETWORK_ERROR = 'Impossible de contacter le serveur. Vérifiez votre connexion.';

/**
 * Section « Gestion des véhicules » du dashboard : charge les données et orchestre
 * le formulaire (ajout / modification) et la liste (suppression)
 */
export default function VehicleManager() {
  const { checkAuth } = useAuth();
  const [vehicles, setVehicles] = useState([]);
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState(null);
  const [editingVehicle, setEditingVehicle] = useState(null);

  // Session expirée : on revérifie l'authentification, ce qui ramène à la page de connexion
  const handleUnauthorized = (result) => {
    if (result.status === 401) {
      checkAuth();
      return true;
    }
    return false;
  };

  // Chargement initial des véhicules et des clients
  useEffect(() => {
    const loadData = async () => {
      try {
        const [vehiclesResult, clientsResult] = await Promise.all([fetchVehicles(), fetchClients()]);
        if (handleUnauthorized(vehiclesResult) || handleUnauthorized(clientsResult)) {
          return;
        }
        if (!vehiclesResult.ok || !clientsResult.ok) {
          setError('Impossible de charger les véhicules.');
          return;
        }
        setVehicles(vehiclesResult.data.vehicles);
        setClients(clientsResult.data.clients);
      } catch (err) {
        console.error('[VehicleManager] Erreur de chargement :', err);
        setError(NETWORK_ERROR);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const handleEdit = (vehicle) => {
    setNotice(null);
    setError(null);
    setEditingVehicle(vehicle);
  };

  // Ajout ou modification ; la liste est mise à jour avec le véhicule renvoyé par l'API
  const handleSubmit = async (formValues) => {
    setNotice(null);
    setError(null);
    try {
      const result = editingVehicle
        ? await updateVehicle(editingVehicle.id, formValues)
        : await createVehicle(formValues);

      if (handleUnauthorized(result)) {
        return { ok: false };
      }
      if (!result.ok) {
        return { ok: false, errors: result.data.errors || [result.data.message || 'Une erreur est survenue.'] };
      }

      const savedVehicle = result.data.vehicle;
      setVehicles((current) => (editingVehicle
        ? current.map((vehicle) => (vehicle.id === savedVehicle.id ? savedVehicle : vehicle))
        : [savedVehicle, ...current]));
      setNotice(`${result.data.message} (${savedVehicle.immatriculation})`);
      setEditingVehicle(null);
      return { ok: true };
    } catch (err) {
      console.error('[VehicleManager] Erreur d\'enregistrement :', err);
      return { ok: false, errors: [NETWORK_ERROR] };
    }
  };

  const handleDelete = async (vehicle) => {
    setNotice(null);
    setError(null);
    try {
      const result = await deleteVehicle(vehicle.id);
      if (handleUnauthorized(result)) {
        return;
      }
      // 404 : déjà supprimé (autre onglet, autre utilisateur), on le retire aussi de la liste
      if (!result.ok && result.status !== 404) {
        setError(result.data.message || 'La suppression a échoué.');
        return;
      }

      setVehicles((current) => current.filter((item) => item.id !== vehicle.id));
      if (editingVehicle?.id === vehicle.id) {
        setEditingVehicle(null);
      }
      setNotice(`Véhicule ${vehicle.immatriculation} supprimé.`);
    } catch (err) {
      console.error('[VehicleManager] Erreur de suppression :', err);
      setError(NETWORK_ERROR);
    }
  };

  const count = vehicles.length;

  return (
    <section className="vehicle-section" aria-labelledby="vehicles-heading">
      <div className="vehicle-section-header">
        <h2 id="vehicles-heading">Gestion des véhicules</h2>
        {!loading && (
          <span className="vehicle-count">
            {count} véhicule{count > 1 ? 's' : ''}
          </span>
        )}
      </div>

      {notice && (
        <div className="alert alert-success" role="status">
          {notice}
        </div>
      )}
      {error && (
        <div className="alert" role="alert">
          {error}
        </div>
      )}

      {/* La clé remonte le formulaire à chaque changement de véhicule : ses champs repartent des bonnes valeurs */}
      <VehicleForm
        key={editingVehicle ? editingVehicle.id : 'new'}
        vehicle={editingVehicle}
        clients={clients}
        onSubmit={handleSubmit}
        onCancel={() => setEditingVehicle(null)}
      />

      {loading ? (
        <div className="vehicle-loading" role="status">
          <div className="spinner"></div>
          <span>Chargement des véhicules...</span>
        </div>
      ) : (
        <VehicleTable vehicles={vehicles} onEdit={handleEdit} onDelete={handleDelete} />
      )}
    </section>
  );
}
