import { useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import { API_ROUTES } from "../services/api";
import "./Location.css";

const DEFAULT_CENTER = { latitude: 43.4484, longitude: 3.754 };
const ETAPES = [
  "A trapper",
  "Trappe",
  "Chez le veterinaire",
  "Sterilise",
  "Identifie (puce / tatouage)",
  "Non identifie",
  "Oriente adoption",
  "Adopte",
  "Relache",
  "En suivi",
];

const CHAT_SECTIONS = [
  {
    title: "1. Informations de trappage",
    fields: [
      { name: "trappageDate", label: "Date", type: "text" },
      { name: "trappageHeure", label: "Heure", type: "text" },
      { name: "commune", label: "Commune", type: "text" },
      {
        name: "typeLieu",
        label: "Type de lieu",
        type: "select",
        options: ["Voie publique", "Terrain prive", "Entreprise", "Autre"],
      },
      { name: "autreTypeLieu", label: "Autre type de lieu", type: "text" },
      { name: "nomEntrepriseParticulier", label: "Nom entreprise / particulier", type: "text" },
      { name: "trappageTelephone", label: "Telephone", type: "text" },
      { name: "colonieSite", label: "Nom de la colonie / site", type: "text" },
    ],
  },
  {
    title: "2. Signalement",
    fields: [
      { name: "signalementNom", label: "Nom / Prenom", type: "text" },
      { name: "signalementTelephone", label: "Telephone", type: "text" },
      { name: "signalementEmail", label: "Email", type: "text" },
    ],
  },
  {
    title: "3. Statut du chat",
    fields: [
      {
        name: "statutChat",
        label: "Statut du chat",
        type: "select",
        options: ["Chat errant", "Chat libre (colonie suivie)", "Chat avec proprietaire"],
      },
      { name: "proprietaireNom", label: "Nom du proprietaire", type: "text" },
      { name: "proprietaireAdresse", label: "Adresse du proprietaire", type: "text" },
      { name: "proprietaireTelephone", label: "Telephone du proprietaire", type: "text" },
    ],
  },
  {
    title: "4. Situation de nourrissage",
    fields: [
      { name: "chatNourri", label: "Chat nourri", type: "select", options: ["Oui", "Non", "Inconnu"] },
      {
        name: "nourrissageType",
        label: "Type de nourrissage",
        type: "select",
        options: ["Particulier", "Association", "Plusieurs personnes"],
      },
      { name: "nourrisseurNom", label: "Nom du nourrisseur", type: "text" },
      { name: "nourrisseurTelephone", label: "Telephone (si accord)", type: "text" },
    ],
  },
  {
    title: "5. Informations sanitaires",
    fields: [
      { name: "sterilise", label: "Sterilise", type: "select", options: ["Oui", "Non", "Inconnu"] },
      { name: "dateSterilisation", label: "Date de sterilisation", type: "text" },
      {
        name: "identificationType",
        label: "Identification",
        type: "select",
        options: ["Puce", "Tatoue", "Non identifie", "Inconnu"],
      },
      { name: "identificationNumero", label: "Numero identification", type: "text" },
      { name: "veterinaireNom", label: "Nom du veterinaire", type: "text" },
      { name: "clinique", label: "Clinique", type: "text" },
      {
        name: "financementType",
        label: "Financement",
        type: "select",
        options: ["Association", "Mairie", "Fondation", "Particulier", "Autre"],
      },
      { name: "financementAutre", label: "Autre financement", type: "text" },
    ],
  },
  {
    title: "6. Identite du chat",
    fields: [
      { name: "nomAttribue", label: "Nom attribue", type: "text" },
      { name: "sexe", label: "Sexe", type: "select", options: ["Male", "Femelle", "Indetermine"] },
      { name: "ageApprox", label: "Age approximatif", type: "text" },
    ],
  },
  {
    title: "7. Description physique",
    fields: [
      { name: "couleurRobe", label: "Couleur de la robe", type: "text" },
      { name: "typePelage", label: "Type de pelage", type: "select", options: ["Court", "Mi-long", "Long"] },
      { name: "couleurYeux", label: "Couleur des yeux", type: "text" },
      { name: "signesParticuliers", label: "Signes particuliers", type: "textarea" },
    ],
  },
  {
    title: "8. Suivi et observations",
    fields: [
      { name: "photo", label: "Photo", type: "select", options: ["Oui", "Non"] },
      { name: "photoReference", label: "Numero photo / reference", type: "text" },
      { name: "etatGeneral", label: "Etat general", type: "select", options: ["Bon", "Moyen", "Mauvais", "Urgent"] },
      { name: "comportement", label: "Comportement", type: "select", options: ["Sociable", "Craintif", "Agressif", "Sauvage"] },
      { name: "observations", label: "Observations", type: "textarea" },
    ],
  },
  {
    title: "9. Orientation du chat",
    fields: [
      {
        name: "orientation",
        label: "Orientation",
        type: "select",
        options: ["Relachement sur site", "Adoption envisagee", "En famille d accueil", "Soins / convalescence"],
      },
      { name: "lieuRelachement", label: "Lieu de relachement", type: "text" },
      { name: "dateRelachement", label: "Date de relachement", type: "text" },
    ],
  },
  {
    title: "11. Intervenants",
    fields: [
      { name: "nomTrappeur", label: "Nom du trappeur", type: "text" },
      { name: "associationCollectif", label: "Association / Collectif", type: "text" },
    ],
  },
];

function createEmptyChatForm() {
  return {
    dossierNumero: "",
    trappageDate: "",
    trappageHeure: "",
    adressePrecise: "",
    commune: "",
    typeLieu: "",
    autreTypeLieu: "",
    nomEntrepriseParticulier: "",
    trappageTelephone: "",
    colonieSite: "",
    signalementNom: "",
    signalementTelephone: "",
    signalementEmail: "",
    statutChat: "",
    proprietaireNom: "",
    proprietaireAdresse: "",
    proprietaireTelephone: "",
    chatNourri: "",
    nourrissageType: "",
    nourrisseurNom: "",
    nourrisseurTelephone: "",
    sterilise: "",
    dateSterilisation: "",
    identificationType: "",
    identificationNumero: "",
    veterinaireNom: "",
    clinique: "",
    financementType: "",
    financementAutre: "",
    nomAttribue: "",
    sexe: "",
    ageApprox: "",
    couleurRobe: "",
    typePelage: "",
    couleurYeux: "",
    signesParticuliers: "",
    photo: "",
    photoReference: "",
    etatGeneral: "",
    comportement: "",
    observations: "",
    orientation: "",
    lieuRelachement: "",
    dateRelachement: "",
    etatAvancement: [],
    nomTrappeur: "",
    associationCollectif: "",
  };
}

function renderChatField(field, values, onChange) {
  const commonProps = {
    id: `chat-${field.name}`,
    name: field.name,
    className: "form-control",
    value: values[field.name] || "",
    onChange,
  };

  if (field.type === "textarea") {
    return <textarea {...commonProps} rows="4" />;
  }

  if (field.type === "select") {
    return (
      <select {...commonProps}>
        <option value="">Choisir</option>
        {field.options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    );
  }

  return <input {...commonProps} type="text" />;
}

function createIcon(L, type, isSelected, isTemporary = false) {
  const baseClass = type === "maison" ? "house-marker" : "cat-marker";
  const selectedClass = isSelected ? " is-selected" : "";
  const temporaryClass = isTemporary ? " is-temporary" : "";
  const html = type === "maison" ? '<div class="house-pin"></div>' : '<div class="cat-pin"></div>';

  return L.divIcon({
    className: `${baseClass}${selectedClass}${temporaryClass}`,
    html,
    iconSize: [42, 42],
    iconAnchor: [21, 34],
    popupAnchor: [0, -24],
  });
}

function getLieuKey(lieu) {
  return `${lieu.type}:${lieu.id}`;
}

function getLieuTitle(lieu) {
  if (!lieu) {
    return "";
  }

  return lieu.type === "chat"
    ? lieu.details?.dossierNumero || lieu.label || "Dossier chat"
    : lieu.nom || lieu.label || "Maison";
}

function getLieuSummary(lieu) {
  if (!lieu) {
    return "";
  }

  return lieu.type === "chat"
    ? lieu.details?.adressePrecise || "Aucune adresse"
    : lieu.details?.adresse || "Aucune adresse";
}

function Location() {
  const mapNodeRef = useRef(null);
  const mapRef = useRef(null);
  const markersLayerRef = useRef(null);
  const temporaryMarkerRef = useRef(null);

  const [lieux, setLieux] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [activeType, setActiveType] = useState("chat");
  const [activeLieuKey, setActiveLieuKey] = useState(null);
  const [pendingCoordinates, setPendingCoordinates] = useState(null);
  const [draftNom, setDraftNom] = useState("");
  const [draftDossier, setDraftDossier] = useState("");
  const [draftAdresse, setDraftAdresse] = useState("");
  const [chatForm, setChatForm] = useState(createEmptyChatForm());
  const [maisonForm, setMaisonForm] = useState({
    nom: "",
    adresse: "",
    commentaire: "",
    latitude: "",
    longitude: "",
  });

  const activeLieu = useMemo(
    () => lieux.find((lieu) => getLieuKey(lieu) === activeLieuKey) || lieux[0] || null,
    [lieux, activeLieuKey]
  );

  useEffect(() => {
    const loadLieux = async () => {
      try {
        setError("");
        setIsLoading(true);
        const response = await axios.get(API_ROUTES.lieux);
        const nextLieux = Array.isArray(response.data?.lieux) ? response.data.lieux : [];
        setLieux(nextLieux);
        setActiveLieuKey(nextLieux[0] ? getLieuKey(nextLieux[0]) : null);
      } catch (requestError) {
        console.error("FETCH LIEUX ERROR:", requestError);
        setError("Impossible de charger les lieux.");
      } finally {
        setIsLoading(false);
      }
    };

    loadLieux();
  }, []);

  useEffect(() => {
    if (!successMessage) {
      return undefined;
    }

    const timeoutId = window.setTimeout(() => setSuccessMessage(""), 2600);
    return () => window.clearTimeout(timeoutId);
  }, [successMessage]);

  useEffect(() => {
    if (!mapNodeRef.current || typeof window.L === "undefined" || mapRef.current) {
      return undefined;
    }

    const map = window.L.map(mapNodeRef.current).setView(
      [DEFAULT_CENTER.latitude, DEFAULT_CENTER.longitude],
      13
    );

    window.L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
    }).addTo(map);

    markersLayerRef.current = window.L.layerGroup().addTo(map);
    map.on("click", (event) => {
      setPendingCoordinates({
        latitude: Number(event.latlng.lat.toFixed(6)),
        longitude: Number(event.latlng.lng.toFixed(6)),
      });
      setDraftNom("");
      setDraftDossier("");
      setDraftAdresse("");
      setError("");
    });

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      markersLayerRef.current = null;
      temporaryMarkerRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!mapRef.current || !markersLayerRef.current || typeof window.L === "undefined") {
      return;
    }

    markersLayerRef.current.clearLayers();

    lieux.forEach((lieu) => {
      const marker = window.L.marker([lieu.latitude, lieu.longitude], {
        icon: createIcon(window.L, lieu.type, activeLieu ? getLieuKey(lieu) === getLieuKey(activeLieu) : false),
      }).addTo(markersLayerRef.current);

      marker.on("click", () => {
        setActiveLieuKey(getLieuKey(lieu));
      });
    });
  }, [lieux, activeLieu]);

  useEffect(() => {
    if (!mapRef.current || typeof window.L === "undefined") {
      return;
    }

    if (temporaryMarkerRef.current) {
      temporaryMarkerRef.current.remove();
      temporaryMarkerRef.current = null;
    }

    if (!pendingCoordinates) {
      return;
    }

    const marker = window.L.marker([pendingCoordinates.latitude, pendingCoordinates.longitude], {
      icon: createIcon(window.L, activeType, false, true),
      opacity: 0.88,
    }).addTo(mapRef.current);

    marker.bindPopup(
      `<div class="location-popup"><strong>Nouveau point</strong><div class="location-popup__line">${pendingCoordinates.latitude}, ${pendingCoordinates.longitude}</div><div class="location-popup__line">Complete les champs a droite puis ajoute le point.</div></div>`
    ).openPopup();

    temporaryMarkerRef.current = marker;
  }, [pendingCoordinates, activeType]);

  useEffect(() => {
    if (!activeLieu) {
      setChatForm(createEmptyChatForm());
      setMaisonForm({ nom: "", adresse: "", commentaire: "", latitude: "", longitude: "" });
      return;
    }

    if (activeLieu.type === "chat") {
      setChatForm({
        ...createEmptyChatForm(),
        ...(activeLieu.details || {}),
        etatAvancement: Array.isArray(activeLieu.details?.etatAvancement)
          ? activeLieu.details.etatAvancement
          : [],
      });
    } else {
      setMaisonForm({
        nom: activeLieu.nom || "",
        adresse: activeLieu.details?.adresse || "",
        commentaire: activeLieu.details?.commentaire || "",
        latitude: String(activeLieu.latitude ?? ""),
        longitude: String(activeLieu.longitude ?? ""),
      });
    }

    if (mapRef.current) {
      mapRef.current.panTo([activeLieu.latitude, activeLieu.longitude], {
        animate: true,
        duration: 0.35,
      });
    }
  }, [activeLieu]);

  const handleShowAllPoints = () => {
    if (!mapRef.current || lieux.length === 0) {
      return;
    }

    const points = lieux.map((lieu) => [lieu.latitude, lieu.longitude]);
    if (pendingCoordinates) {
      points.push([pendingCoordinates.latitude, pendingCoordinates.longitude]);
    }

    if (points.length === 1) {
      mapRef.current.setView(points[0], 14);
      return;
    }

    mapRef.current.fitBounds(points, { padding: [40, 40] });
  };

  const handleAddLieu = async () => {
    if (!pendingCoordinates) {
      setError("Clique d'abord sur la carte pour choisir une position.");
      return;
    }

    try {
      setError("");
      const payload = {
        type: activeType,
        latitude: pendingCoordinates.latitude,
        longitude: pendingCoordinates.longitude,
      };

      if (activeType === "chat") {
        payload.nom = draftDossier.trim() ? `Dossier ${draftDossier.trim()}` : "";
        payload.details = {
          ...createEmptyChatForm(),
          dossierNumero: draftDossier.trim(),
          adressePrecise: draftAdresse.trim(),
        };
      } else {
        payload.nom = draftNom.trim() || `Maison ${lieux.length + 1}`;
        payload.adresse = draftAdresse.trim();
        payload.commentaire = "";
      }

      const response = await axios.post(API_ROUTES.lieux, payload);
      const createdLieu = response.data?.lieu;

      setLieux((current) => [...current, createdLieu]);
      setActiveLieuKey(getLieuKey(createdLieu));
      setPendingCoordinates(null);
      setDraftNom("");
      setDraftDossier("");
      setDraftAdresse("");
      setSuccessMessage("Le point a bien ete ajoute.");
    } catch (requestError) {
      console.error("ADD LIEU ERROR:", requestError);
      setError(requestError.response?.data?.message || "Impossible d'ajouter ce point.");
    }
  };

  const handleDeleteSelected = async () => {
    if (!activeLieu) {
      return;
    }

    const confirmed = window.confirm(
      activeLieu.type === "chat"
        ? "Voulez-vous vraiment supprimer cette fiche chat ?"
        : "Voulez-vous vraiment supprimer cette maison ?"
    );

    if (!confirmed) {
      return;
    }

    try {
      const url =
        activeLieu.type === "chat"
          ? `${API_ROUTES.lieux}/chat/${activeLieu.id}`
          : `${API_ROUTES.lieux}/maison/${activeLieu.id}`;

      await axios.delete(url);

      const nextLieux = lieux.filter((lieu) => getLieuKey(lieu) !== getLieuKey(activeLieu));
      setLieux(nextLieux);
      setActiveLieuKey(nextLieux[0] ? getLieuKey(nextLieux[0]) : null);
      setSuccessMessage("Le point a bien ete supprime.");
      setError("");
    } catch (requestError) {
      console.error("DELETE LIEU ERROR:", requestError);
      setError(requestError.response?.data?.message || "Impossible de supprimer ce point.");
    }
  };

  const handleSaveMaison = async () => {
    if (!activeLieu || activeLieu.type !== "maison") {
      return;
    }

    try {
      const response = await axios.put(`${API_ROUTES.lieux}/maison/${activeLieu.id}`, {
        nom: maisonForm.nom.trim(),
        adresse: maisonForm.adresse.trim(),
        commentaire: maisonForm.commentaire.trim(),
        latitude: Number(maisonForm.latitude),
        longitude: Number(maisonForm.longitude),
      });

      const updatedLieu = response.data?.lieu;
      setLieux((current) => current.map((lieu) => (getLieuKey(lieu) === getLieuKey(activeLieu) ? updatedLieu : lieu)));
      setActiveLieuKey(getLieuKey(updatedLieu));
      setSuccessMessage("La fiche maison a bien ete enregistree.");
      setError("");
    } catch (requestError) {
      console.error("SAVE MAISON ERROR:", requestError);
      setError(requestError.response?.data?.message || "Impossible d'enregistrer la maison.");
    }
  };

  const handleSaveChat = async () => {
    if (!activeLieu || activeLieu.type !== "chat") {
      return;
    }

    try {
      const response = await axios.put(`${API_ROUTES.lieux}/chat/${activeLieu.id}/fiche`, {
        latitude: activeLieu.latitude,
        longitude: activeLieu.longitude,
        details: chatForm,
      });

      const updatedLieu = response.data?.lieu;
      setLieux((current) => current.map((lieu) => (getLieuKey(lieu) === getLieuKey(activeLieu) ? updatedLieu : lieu)));
      setActiveLieuKey(getLieuKey(updatedLieu));
      setSuccessMessage("La fiche chat a bien ete enregistree.");
      setError("");
    } catch (requestError) {
      console.error("SAVE CHAT ERROR:", requestError);
      setError(requestError.response?.data?.message || "Impossible d'enregistrer la fiche chat.");
    }
  };

  return (
    <div className="container location-page">
      <div className="location-toolbar">
        <div>
          <h1 className="mb-2">Locations</h1>
          <p className="text-muted mb-0">Carte interactive connectee a l&apos;API Symfony.</p>
        </div>

        <div className="location-toolbar__actions">
          <div className="location-type-switch">
            <button
              type="button"
              className={`location-type-switch__button${activeType === "chat" ? " is-active" : ""}`}
              onClick={() => setActiveType("chat")}
            >
              Chat
            </button>
            <button
              type="button"
              className={`location-type-switch__button${activeType === "maison" ? " is-active" : ""}`}
              onClick={() => setActiveType("maison")}
            >
              Maison
            </button>
          </div>
          <button type="button" className="btn btn-outline-primary" onClick={handleShowAllPoints}>
            Voir tous les points
          </button>
        </div>
      </div>

      {isLoading && <div className="alert alert-info">Chargement des lieux...</div>}
      {!isLoading && error && <div className="alert alert-danger">{error}</div>}
      {successMessage && <div className="alert alert-success">{successMessage}</div>}

      <div className="location-shell">
        <div className="location-main-column">
          <section className="location-map-panel">
            <div className="location-map-header">
              <h2 className="h4 mb-1">Carte</h2>
              <p className="text-muted mb-0">Clique sur la carte pour preparer un nouveau point.</p>
            </div>
            <div ref={mapNodeRef} className="location-map" />
          </section>

          <section className="location-list-panel">
            <div className="location-panel-header">
              <h3 className="h5 mb-1">Liste des lieux</h3>
              <p className="text-muted mb-0">Selectionne un point pour afficher ou modifier sa fiche.</p>
            </div>
            <div className="location-list">
              {lieux.map((lieu) => (
                <button
                  key={getLieuKey(lieu)}
                  type="button"
                  className={`location-list__item${activeLieu && getLieuKey(lieu) === getLieuKey(activeLieu) ? " is-active" : ""}`}
                  onClick={() => setActiveLieuKey(getLieuKey(lieu))}
                >
                  <div className="fw-semibold">{getLieuTitle(lieu)}</div>
                  <div className="text-muted small">{getLieuSummary(lieu)}</div>
                </button>
              ))}
            </div>
          </section>
        </div>

        <aside className="location-sidebar">
          <section className="location-side-card">
            <header className="location-sidebar__header">
            <h2 className="h4 mb-2">Point actif</h2>
            {activeLieu ? (
              <div className="location-summary">
                <div className="location-summary__card">
                  <span className={`location-badge ${activeLieu.type === "chat" ? "location-badge--chat" : "location-badge--maison"}`}>
                    {activeLieu.type}
                  </span>
                  <h3 className="h5 mt-3 mb-1">{getLieuTitle(activeLieu)}</h3>
                  <p className="location-summary__meta">{getLieuSummary(activeLieu)}</p>
                  <p className="location-summary__meta mb-0">
                    {activeLieu.latitude}, {activeLieu.longitude}
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-muted mb-0">Aucun point selectionne.</p>
            )}
            </header>
          </section>

          <section className="location-side-card">
            <h3 className="h5">Nouveau point</h3>
            {pendingCoordinates ? (
              <div className="location-form-grid">
                <div className="alert alert-light mb-0">
                  Coordonnees : {pendingCoordinates.latitude}, {pendingCoordinates.longitude}
                </div>
                {activeType === "chat" ? (
                  <>
                    <input className="form-control" placeholder="Numero de dossier" value={draftDossier} onChange={(event) => setDraftDossier(event.target.value)} />
                    <input className="form-control" placeholder="Adresse" value={draftAdresse} onChange={(event) => setDraftAdresse(event.target.value)} />
                  </>
                ) : (
                  <>
                    <input className="form-control" placeholder="Nom de la maison" value={draftNom} onChange={(event) => setDraftNom(event.target.value)} />
                    <input className="form-control" placeholder="Adresse" value={draftAdresse} onChange={(event) => setDraftAdresse(event.target.value)} />
                  </>
                )}
                <div className="location-actions">
                  <button type="button" className="btn btn-primary" onClick={handleAddLieu}>Ajouter le point</button>
                  <button type="button" className="btn btn-outline-secondary" onClick={() => setPendingCoordinates(null)}>Annuler</button>
                </div>
              </div>
            ) : (
              <p className="text-muted mb-0">Clique sur la carte pour preparer un point.</p>
            )}
          </section>

          {activeLieu?.type === "maison" && (
            <section className="location-side-card location-edit-card">
              <h3 className="h5">Fiche maison</h3>
              <div className="location-form-grid">
                <input className="form-control" name="nom" placeholder="Nom" value={maisonForm.nom} onChange={(event) => setMaisonForm((current) => ({ ...current, nom: event.target.value }))} />
                <input className="form-control" name="adresse" placeholder="Adresse" value={maisonForm.adresse} onChange={(event) => setMaisonForm((current) => ({ ...current, adresse: event.target.value }))} />
                <textarea className="form-control" rows="3" placeholder="Commentaire" value={maisonForm.commentaire} onChange={(event) => setMaisonForm((current) => ({ ...current, commentaire: event.target.value }))} />
                <div className="location-form-grid location-form-grid--two">
                  <input className="form-control" placeholder="Latitude" value={maisonForm.latitude} onChange={(event) => setMaisonForm((current) => ({ ...current, latitude: event.target.value }))} />
                  <input className="form-control" placeholder="Longitude" value={maisonForm.longitude} onChange={(event) => setMaisonForm((current) => ({ ...current, longitude: event.target.value }))} />
                </div>
                <div className="location-actions">
                  <button type="button" className="btn btn-primary" onClick={handleSaveMaison}>Enregistrer la maison</button>
                  <button type="button" className="btn btn-outline-danger" onClick={handleDeleteSelected}>Supprimer</button>
                </div>
              </div>
            </section>
          )}

          {activeLieu?.type === "chat" && (
            <section className="location-side-card location-edit-card">
              <h3 className="h5">Fiche chat</h3>
              <div className="location-form-grid">
                <div className="location-card-block">
                  <h4 className="h6">Numero de dossier</h4>
                  <input
                    className="form-control"
                    placeholder="Numero de dossier"
                    value={chatForm.dossierNumero}
                    onChange={(event) => setChatForm((current) => ({ ...current, dossierNumero: event.target.value }))}
                  />
                  <p className="text-muted small mb-2">(Format conseille : Annee - Quartier - Numero)</p>
                  <label htmlFor="chat-adresse-precise" className="form-label">Adresse</label>
                  <input
                    id="chat-adresse-precise"
                    className="form-control"
                    placeholder="Adresse precise"
                    value={chatForm.adressePrecise}
                    onChange={(event) => setChatForm((current) => ({ ...current, adressePrecise: event.target.value }))}
                  />
                </div>

                {CHAT_SECTIONS.map((section) => (
                  <div key={section.title} className="location-card-block">
                    <h4 className="h6">{section.title}</h4>
                    <div className="location-form-grid">
                      {section.fields.map((field) => (
                        <div key={field.name}>
                          <label htmlFor={`chat-${field.name}`} className="form-label">
                            {field.label}
                          </label>
                          {renderChatField(field, chatForm, (event) =>
                            setChatForm((current) => ({
                              ...current,
                              [field.name]: event.target.value,
                            }))
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}

                <div className="location-card-block">
                  <h4 className="h6">10. Etat d avancement du dossier</h4>
                  <div className="location-checkbox-grid">
                    {ETAPES.map((etape) => (
                      <label key={etape} className="form-check">
                        <input
                          type="checkbox"
                          className="form-check-input"
                          checked={chatForm.etatAvancement.includes(etape)}
                          onChange={(event) =>
                            setChatForm((current) => ({
                              ...current,
                              etatAvancement: event.target.checked
                                ? [...current.etatAvancement, etape]
                                : current.etatAvancement.filter((item) => item !== etape),
                            }))
                          }
                        />
                        <span className="form-check-label">{etape}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="location-actions">
                  <button type="button" className="btn btn-primary" onClick={handleSaveChat}>Enregistrer la fiche chat</button>
                  <button type="button" className="btn btn-outline-danger" onClick={handleDeleteSelected}>Supprimer</button>
                </div>
              </div>
            </section>
          )}
        </aside>
      </div>
    </div>
  );
}

export default Location;
