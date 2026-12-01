import React, { useEffect, useRef, useState } from 'react';

// Mêmes bornes que l'API (middleware validateVehicle) : ici pour guider la saisie, l'API reste juge
const MIN_YEAR = 1886;
const MAX_YEAR = new Date().getFullYear() + 1;
const EMPTY_FORM = { immatriculation: '', marque: '', modele: '', annee: '', client_id: '' };

/**
 * Valeurs du formulaire à partir d'un véhicule de l'API (champs vides si ajout)
 */
function toFormValues(vehicle) {
  if (!vehicle) {
    return EMPTY_FORM;
  }
  return {
    immatriculation: vehicle.immatriculation,
    marque: vehicle.marque,
    modele: vehicle.modele,
    annee: vehicle.annee ?? '',
    client_id: vehicle.client ? String(vehicle.client.id) : '',
  };
}

/**
 * Formulaire d'ajout (vehicle absent) ou de modification (vehicle fourni) d'un véhicule.
 * onSubmit renvoie { ok, errors } : le formulaire se vide en cas de succès, affiche les erreurs sinon.
 */
export default function VehicleForm({ vehicle, clients, onSubmit, onCancel }) {
  const isEditing = Boolean(vehicle);
  const [values, setValues] = useState(() => toFormValues(vehicle));
  const [errors, setErrors] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const firstInputRef = useRef(null);

  // En modification, place le curseur dans le formulaire (le navigateur fait défiler la page jusqu'à lui)
  useEffect(() => {
    if (isEditing) {
      firstInputRef.current?.focus();
    }
  }, [isEditing]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors([]);
    setIsSubmitting(true);

    const result = await onSubmit(values);

    setIsSubmitting(false);
    if (result.ok) {
      setValues(EMPTY_FORM);
    } else if (result.errors) {
      setErrors(result.errors);
    }
  };

  return (
    <form className="vehicle-form" onSubmit={handleSubmit} aria-labelledby="vehicle-form-title">
      <h3 id="vehicle-form-title">
        {isEditing ? `Modifier le véhicule ${vehicle.immatriculation}` : 'Ajouter un véhicule'}
      </h3>

      {errors.length > 0 && (
        <div className="alert" role="alert">
          <ul className="form-errors">
            {errors.map((message) => (
              <li key={message}>{message}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="vehicle-form-grid">
        <div className="form-group">
          <label htmlFor="vehicle-immatriculation">Immatriculation</label>
          <input
            ref={firstInputRef}
            id="vehicle-immatriculation"
            name="immatriculation"
            type="text"
            required
            maxLength={20}
            placeholder="Ex : AB-123-CD"
            autoComplete="off"
            value={values.immatriculation}
            onChange={handleChange}
            disabled={isSubmitting}
          />
        </div>

        <div className="form-group">
          <label htmlFor="vehicle-marque">Marque</label>
          <input
            id="vehicle-marque"
            name="marque"
            type="text"
            required
            maxLength={50}
            placeholder="Ex : Renault"
            value={values.marque}
            onChange={handleChange}
            disabled={isSubmitting}
          />
        </div>

        <div className="form-group">
          <label htmlFor="vehicle-modele">Modèle</label>
          <input
            id="vehicle-modele"
            name="modele"
            type="text"
            required
            maxLength={50}
            placeholder="Ex : Clio"
            value={values.modele}
            onChange={handleChange}
            disabled={isSubmitting}
          />
        </div>

        <div className="form-group">
          <label htmlFor="vehicle-annee">Année (facultatif)</label>
          <input
            id="vehicle-annee"
            name="annee"
            type="number"
            min={MIN_YEAR}
            max={MAX_YEAR}
            step={1}
            placeholder={`Ex : ${MAX_YEAR - 1}`}
            value={values.annee}
            onChange={handleChange}
            disabled={isSubmitting}
          />
        </div>

        <div className="form-group">
          <label htmlFor="vehicle-client">Client (facultatif)</label>
          <select
            id="vehicle-client"
            name="client_id"
            value={values.client_id}
            onChange={handleChange}
            disabled={isSubmitting}
          >
            <option value="">Aucun client</option>
            {clients.map((client) => (
              <option key={client.id} value={client.id}>
                {client.prenom} {client.nom}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="vehicle-form-actions">
        <button type="submit" className="btn-primary" disabled={isSubmitting}>
          {isSubmitting
            ? 'Enregistrement...'
            : isEditing ? 'Enregistrer les modifications' : 'Ajouter le véhicule'}
        </button>
        {isEditing && (
          <button type="button" className="btn-link" onClick={onCancel} disabled={isSubmitting}>
            Annuler
          </button>
        )}
      </div>
    </form>
  );
}
