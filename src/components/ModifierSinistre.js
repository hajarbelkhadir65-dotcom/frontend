import React, { useState, useRef, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';

const baseURL = api.defaults.baseURL.replace('/api', '') + '/'; // Dynamic base for images

const ModifierSinistre = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const fileInputRef = useRef(null);

    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [fetchLoading, setFetchLoading] = useState(true);
    const [isSubmitted, setIsSubmitted] = useState(false);

    const [formData, setFormData] = useState({
        date_accident: '',
        heure_accident: '',
        type_accident: '',
        ville: '',
        lieu_precis: '',
        latitude: null,
        longitude: null,
        police: 'Non',
        description: ''
    });

    // Photos existantes récupérées du backend
    const [existingPhotos, setExistingPhotos] = useState([]);
    const [photosToDelete, setPhotosToDelete] = useState([]);

    // Nouvelles photos à ajouter
    const [newPhotos, setNewPhotos] = useState([]);
    const [newPreviewUrls, setNewPreviewUrls] = useState([]);

    // Récupération des données existantes
    useEffect(() => {
        const fetchSinistre = async () => {
            try {
                const response = await api.get(`/client/sinistres/${id}`);
                const data = response.data;

                setFormData({
                    date_accident: data.date_accident || '',
                    heure_accident: data.heure_accident || '',
                    type_accident: data.type_accident || '',
                    ville: data.ville || '',
                    lieu_precis: data.lieu_precis || '',
                    latitude: data.latitude || null,
                    longitude: data.longitude || null,
                    police: data.police || 'Non',
                    description: data.description || ''
                });

                setExistingPhotos(data.photos || []);
                setFetchLoading(false);
            } catch (error) {
                console.error("Erreur lors de la récupération :", error);
                alert("Impossible de charger les données du sinistre.");
                navigate('/client/mes-sinistres');
            }
        };
        fetchSinistre();
    }, [id, navigate]);

    // Géolocalisation automatique (mise à jour si pas de coords)
    useEffect(() => {
        if (navigator.geolocation && !formData.latitude && !fetchLoading) {
            navigator.geolocation.getCurrentPosition(async (pos) => {
                const { latitude, longitude } = pos.coords;
                try {
                    const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
                    const data = await res.json();
                    setFormData(prev => ({
                        ...prev,
                        latitude,
                        longitude,
                        lieu_precis: data.display_name || `${latitude}, ${longitude}`,
                        ville: data.address?.city || data.address?.town || prev.ville || 'Safi'
                    }));
                } catch (e) {
                    setFormData(prev => ({ ...prev, latitude, longitude, lieu_precis: `${latitude}, ${longitude}` }));
                }
            });
        }
    }, [fetchLoading, formData.latitude]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    // Nouvelles photos
    const handleFileChange = (e) => {
        const selectedFiles = Array.from(e.target.files);
        const updatedPhotos = [...newPhotos, ...selectedFiles];
        setNewPhotos(updatedPhotos);
        const urls = updatedPhotos.map(file => URL.createObjectURL(file));
        setNewPreviewUrls(urls);
    };

    const removeNewPhoto = (index) => {
        const updatedPhotos = newPhotos.filter((_, i) => i !== index);
        const updatedUrls = newPreviewUrls.filter((_, i) => i !== index);
        setNewPhotos(updatedPhotos);
        setNewPreviewUrls(updatedUrls);
    };

    // Photos existantes
    const markPhotoForDeletion = (photoId) => {
        setPhotosToDelete([...photosToDelete, photoId]);
        setExistingPhotos(existingPhotos.filter(p => p.id !== photoId));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        const data = new FormData();
        data.append('_method', 'PUT');
        data.append('date_accident', formData.date_accident);
        data.append('heure_accident', formData.heure_accident);
        data.append('type_accident', formData.type_accident);
        data.append('description', formData.description);
        data.append('ville', formData.ville || 'Safi');
        data.append('lieu_precis', formData.lieu_precis || 'Non précisé');
        if (formData.latitude) data.append('latitude', formData.latitude);
        if (formData.longitude) data.append('longitude', formData.longitude);
        data.append('police', formData.police);

        // Nouvelles photos
        newPhotos.forEach((file) => {
            data.append('photos[]', file);
        });

        // Photos à supprimer
        photosToDelete.forEach((pid) => {
            data.append('photos_to_delete[]', pid);
        });

        try {
            const response = await api.post(`/sinistres/${id}`, data, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            if (response.data.status === 'success' || response.status === 200) {
                setIsSubmitted(true);
            } else {
                alert("Modifications enregistrées avec succès !");
                navigate('/client/mes-sinistres');
            }
        } catch (error) {
            console.error("Erreur mise à jour :", error);
            alert("Erreur lors de l'enregistrement des modifications.");
        } finally {
            setLoading(false);
        }
    };

    if (fetchLoading) {
        return (
            <div style={pageContainer}>
                <div style={{ textAlign: 'center', paddingTop: '100px', color: '#64748B', fontWeight: '500' }}>
                    Chargement du dossier...
                </div>
            </div>
        );
    }

    // Vue succès (récapitulatif)
    if (isSubmitted) {
        return (
            <div style={pageContainer}>
                <div style={successCard}>
                    <div style={{ fontSize: '48px', marginBottom: '20px' }}>✅</div>
                    <h2 style={{ color: '#1E293B', marginBottom: '10px' }}>Modifications enregistrées !</h2>
                    <p style={{ color: '#64748B', marginBottom: '30px' }}>Votre déclaration a été mise à jour avec succès.</p>
                    <div style={{ display: 'flex', gap: '15px', justifyContent: 'center' }}>
                        <button onClick={() => navigate('/client/mes-sinistres')} style={primaryAction}>
                            Voir mes sinistres
                        </button>
                        <button onClick={() => navigate('/client/dashboard')} style={secondaryAction}>
                            Tableau de bord
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div style={pageContainer}>
            <div style={headerSection}>
                <h1 style={titleFigma}>Modifier la déclaration</h1>
                <div style={stepperFigma}>
                    <span style={step === 1 ? activeStep : inactiveStep}>1</span>
                    <div style={lineFigma}></div>
                    <span style={step === 2 ? activeStep : inactiveStep}>2</span>
                    <div style={lineFigma}></div>
                    <span style={step === 3 ? activeStep : inactiveStep}>3</span>
                </div>
            </div>

            <div style={formCardFigma}>
                <form onSubmit={handleSubmit}>
                    {/* ÉTAPE 1 : Informations Générales */}
                    {step === 1 && (
                        <div>
                            <h3 style={sectionTitleWeb}>1. Informations Générales</h3>

                            <div style={group}>
                                <label style={label}>Type d'accident *</label>
                                <select
                                    name="type_accident"
                                    value={formData.type_accident}
                                    onChange={handleChange}
                                    style={input}
                                    required
                                >
                                    <option value="">Sélectionnez un type</option>
                                    <option value="Collision avec un autre véhicule">Collision avec un autre véhicule</option>
                                    <option value="Choc avec un obstacle">Choc avec un obstacle</option>
                                    <option value="Bris de glace">Bris de glace</option>
                                    <option value="Vol ou tentative de vol">Vol ou tentative de vol</option>
                                    <option value="Incendie">Incendie</option>
                                    <option value="Vandalisme">Vandalisme</option>
                                    <option value="Dégât des eaux">Dégât des eaux</option>
                                    <option value="Autre">Autre</option>
                                </select>
                            </div>

                            <div style={row}>
                                <div style={col}>
                                    <label style={label}>Date *</label>
                                    <input type="date" name="date_accident" value={formData.date_accident} onChange={handleChange} style={input} required />
                                </div>
                                <div style={col}>
                                    <label style={label}>Heure *</label>
                                    <input type="time" name="heure_accident" value={formData.heure_accident} onChange={handleChange} style={input} required />
                                </div>
                            </div>

                            <div style={group}>
                                <label style={label}>Lieu précis</label>
                                <input type="text" name="lieu_precis" value={formData.lieu_precis} onChange={handleChange} style={input} placeholder="Adresse détaillée..." />
                            </div>

                            <div style={row}>
                                <div style={col}>
                                    <label style={label}>Ville</label>
                                    <input type="text" name="ville" value={formData.ville} onChange={handleChange} style={input} />
                                </div>
                                <div style={col}>
                                    <label style={label}>Police présente ?</label>
                                    <select name="police" value={formData.police} onChange={handleChange} style={input}>
                                        <option value="Non">Non</option>
                                        <option value="Oui">Oui</option>
                                    </select>
                                </div>
                            </div>

                            {(formData.latitude && formData.longitude) && (
                                <div style={{ ...group, fontSize: '12px', color: '#64748B', backgroundColor: '#F0F7FF', padding: '10px', borderRadius: '8px' }}>
                                    📍 Coordonnées GPS : {Number(formData.latitude).toFixed(4)}, {Number(formData.longitude).toFixed(4)}
                                </div>
                            )}

                            <button type="button" onClick={() => setStep(2)} style={submitBtn}>SUIVANT</button>
                        </div>
                    )}

                    {/* ÉTAPE 2 : Description */}
                    {step === 2 && (
                        <div>
                            <h3 style={sectionTitleWeb}>2. Description des faits</h3>
                            <textarea
                                name="description"
                                rows="6"
                                placeholder="Décrivez l'accident..."
                                value={formData.description}
                                onChange={handleChange}
                                style={textarea}
                                required
                            ></textarea>
                            <div style={row}>
                                <button type="button" onClick={() => setStep(1)} style={backBtn}>RETOUR</button>
                                <button type="button" onClick={() => setStep(3)} style={submitBtn}>SUIVANT</button>
                            </div>
                        </div>
                    )}

                    {/* ÉTAPE 3 : Photos */}
                    {step === 3 && (
                        <div>
                            <h3 style={sectionTitleWeb}>3. Photos du sinistre</h3>

                            {/* Photos existantes */}
                            {existingPhotos.length > 0 && (
                                <div style={{ marginBottom: '20px' }}>
                                    <label style={label}>Photos actuelles</label>
                                    <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                                        {existingPhotos.map((p) => (
                                            <div key={p.id} style={{ position: 'relative' }}>
                                                <img
                                                    src={`${baseURL}storage/${p.path}`}
                                                    alt="sinistre"
                                                    style={thumb}
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => markPhotoForDeletion(p.id)}
                                                    style={removeBtnStyle}
                                                    title="Supprimer cette photo"
                                                >
                                                    ×
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Upload nouvelles photos */}
                            <div style={group}>
                                <label style={label}>Ajouter de nouvelles photos</label>
                                <div onClick={() => fileInputRef.current.click()} style={uploadArea}>
                                    {newPreviewUrls.length > 0 ? (
                                        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', justifyContent: 'center' }}>
                                            {newPreviewUrls.map((url, i) => (
                                                <div key={i} style={{ position: 'relative' }}>
                                                    <img src={url} alt="preview" style={thumb} />
                                                    <button
                                                        type="button"
                                                        onClick={(e) => { e.stopPropagation(); removeNewPhoto(i); }}
                                                        style={removeBtnStyle}
                                                    >
                                                        ×
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <p style={{ color: '#64748B', margin: 0 }}>Cliquez pour ajouter des photos de preuves</p>
                                    )}
                                </div>
                                <input type="file" multiple ref={fileInputRef} onChange={handleFileChange} style={{ display: 'none' }} accept="image/*" />
                            </div>

                            <div style={row}>
                                <button type="button" onClick={() => setStep(2)} style={backBtn}>RETOUR</button>
                                <button type="submit" disabled={loading} style={submitBtn}>
                                    {loading ? "ENREGISTREMENT..." : "ENREGISTRER LES MODIFICATIONS"}
                                </button>
                            </div>
                        </div>
                    )}
                </form>
            </div>
        </div>
    );
};

// --- STYLES (Harmonisés avec DeclareSinistre) ---
const pageContainer = { padding: '40px', backgroundColor: '#F8FAFC', minHeight: '100vh' };
const headerSection = { textAlign: 'center', marginBottom: '30px' };
const titleFigma = { fontSize: '24px', color: '#1E293B' };
const stepperFigma = { display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '10px' };
const activeStep = { width: '30px', height: '30px', borderRadius: '50%', backgroundColor: '#0056A6', color: 'white', display: 'flex', justifyContent: 'center', alignItems: 'center', fontWeight: 'bold' };
const inactiveStep = { ...activeStep, backgroundColor: '#E2E8F0', color: '#64748B' };
const lineFigma = { width: '40px', height: '2px', backgroundColor: '#E2E8F0' };
const formCardFigma = { backgroundColor: 'white', padding: '30px', borderRadius: '15px', maxWidth: '600px', margin: '0 auto', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' };
const sectionTitleWeb = { fontSize: '16px', color: '#0056A6', marginBottom: '15px', fontWeight: 'bold' };
const input = { width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #E2E8F0', marginBottom: '10px', boxSizing: 'border-box', fontSize: '14px' };
const textarea = { ...input, resize: 'none' };
const label = { fontSize: '13px', color: '#64748B', display: 'block', marginBottom: '5px' };
const row = { display: 'flex', gap: '10px' };
const col = { flex: 1 };
const group = { marginBottom: '10px' };
const uploadArea = { border: '2px dashed #0056A6', padding: '30px', borderRadius: '10px', textAlign: 'center', cursor: 'pointer', backgroundColor: '#F0F7FF' };
const thumb = { width: '80px', height: '80px', borderRadius: '5px', objectFit: 'cover' };
const removeBtnStyle = { position: 'absolute', top: '-5px', right: '-5px', backgroundColor: '#FF4D4F', color: 'white', border: 'none', borderRadius: '50%', width: '22px', height: '22px', cursor: 'pointer', fontSize: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center' };
const submitBtn = { width: '100%', padding: '14px', backgroundColor: '#0056A6', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', marginTop: '15px', fontWeight: 'bold', fontSize: '14px' };
const backBtn = { ...submitBtn, backgroundColor: '#64748B' };
const successCard = { maxWidth: '500px', margin: '100px auto', backgroundColor: 'white', padding: '50px', borderRadius: '16px', textAlign: 'center', boxShadow: '0 10px 25px rgba(0,0,0,0.08)' };
const primaryAction = { padding: '12px 25px', backgroundColor: '#0056A6', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontSize: '14px' };
const secondaryAction = { ...primaryAction, backgroundColor: '#64748B' };

export default ModifierSinistre;

