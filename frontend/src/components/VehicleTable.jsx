import React, { useState } from 'react';

/**
 * Liste des véhicules, avec modification et suppression confirmée dans la ligne
 */
export default function VehicleTable({ vehicles, onEdit, onDelete }) {
  // Véhicule dont la suppression attend une confirmation, et véhicule en cours de suppression
  const [pendingDeleteId, setPendingDeleteId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  if (vehicles.length === 0) {
    return <p className="vehicle-empty">Aucun véhicule enregistré pour le moment.</p>;
  }

  const confirmDelete = async (vehicle) => {
    setDeletingId(vehicle.id);
    await onDelete(vehicle);
    setDeletingId(null);
    setPendingDeleteId(null);
  };

  return (
    <div className="table-wrapper">
      <table className="vehicle-table">
        <caption className="visually-hidden">Liste des véhicules enregistrés</caption>
        <thead>
          <tr>
            <th scope="col">Immatriculation</th>
            <th scope="col">Marque</th>
            <th scope="col">Modèle</th>
            <th scope="col">Année</th>
            <th scope="col">Client</th>
            <th scope="col"><span className="visually-hidden">Actions</span></th>
          </tr>
        </thead>
        <tbody>
          {vehicles.map((vehicle) => {
            const isPendingDelete = pendingDeleteId === vehicle.id;
            const isDeleting = deletingId === vehicle.id;

            return (
              <tr key={vehicle.id}>
                <td className="plate">{vehicle.immatriculation}</td>
                <td>{vehicle.marque}</td>
                <td>{vehicle.modele}</td>
                <td>{vehicle.annee ?? <span className="cell-empty">—</span>}</td>
                <td>
                  {vehicle.client
                    ? `${vehicle.client.prenom} ${vehicle.client.nom}`
                    : <span className="cell-empty">Aucun client</span>}
                </td>
                <td>
                  <div className="row-actions">
                    {isPendingDelete ? (
                      <>
                        <span className="confirm-text">Supprimer ?</span>
                        <button
                          type="button"
                          className="btn-danger btn-danger-solid"
                          onClick={() => confirmDelete(vehicle)}
                          disabled={isDeleting}
                          aria-label={`Confirmer la suppression du véhicule ${vehicle.immatriculation}`}
                        >
                          {isDeleting ? 'Suppression...' : 'Confirmer'}
                        </button>
                        {/* Focus sur Annuler : un appui sur Entrée par réflexe ne supprime rien */}
                        <button
                          type="button"
                          className="btn-link"
                          onClick={() => setPendingDeleteId(null)}
                          disabled={isDeleting}
                          autoFocus
                        >
                          Annuler
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          className="btn-link"
                          onClick={() => onEdit(vehicle)}
                          aria-label={`Modifier le véhicule ${vehicle.immatriculation}`}
                        >
                          Modifier
                        </button>
                        <button
                          type="button"
                          className="btn-danger"
                          onClick={() => setPendingDeleteId(vehicle.id)}
                          aria-label={`Supprimer le véhicule ${vehicle.immatriculation}`}
                        >
                          Supprimer
                        </button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
