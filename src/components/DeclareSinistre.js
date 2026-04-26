import React, { useState, useRef, useEffect } from 'react';
import api from '../api/axios';

const DeclareSinistre = () => {
    const fileInputRef = useRef(null);
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [sinistreData, setSinistreData] = useState(null);
    const [photos, setPhotos] = useState([]); 
    const [previewUrls, setPreviewUrls] = useState([]); 

    const [formData, setFormData] = useState({
        date_accident: '',
        heure_accident: '',
        type_accident: '', // Initialisé vide pour forcer le choix via le select
        ville: 'Safi',
        lieu_precis: 'Détection en cours...',
        latitude: null,
        longitude: null,
        police: 'Non',
        description: ''
    });

    // Géolocalisation automatique
    useEffect(() => {
        if (navigator.geolocation) {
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
                        ville: data.address.city || data.address.town || 'Safi'
                    }));
                } catch (e) {
                    setFormData(prev => ({ ...prev, latitude, longitude, lieu_precis: `${latitude}, ${longitude}` }));
                }
            });
        }
    }, []);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleFileChange = (e) => {
        const selectedFiles = Array.from(e.target.files);
        const updatedPhotos = [...photos, ...selectedFiles];
        setPhotos(updatedPhotos);
        
        const urls = updatedPhotos.map(file => URL.createObjectURL(file));
        setPreviewUrls(urls);
    };

    const removePhoto = (index) => {
        const updatedPhotos = photos.filter((_, i) => i !== index);
        const updatedUrls = previewUrls.filter((_, i) => i !== index);
        setPhotos(updatedPhotos);
        setPreviewUrls(updatedUrls);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        const data = new FormData();
        data.append('date_accident', formData.date_accident);
        data.append('heure_accident', formData.heure_accident);
        data.append('type_accident', formData.type_accident);
        data.append('description', formData.description);
        data.append('ville', formData.ville || 'Safi');
        data.append('lieu_precis', formData.lieu_precis || 'Non précisé');
        
        if (formData.latitude) data.append('latitude', formData.latitude);
        if (formData.longitude) data.append('longitude', formData.longitude);
        data.append('police', formData.police);

        photos.forEach((file) => {
            data.append('photos[]', file);
        });

        try {
            const response = await api.post('/sinistres', data, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            if (response.data.status === 'success') {
                setSinistreData(response.data.data);
                setIsSubmitted(true);
            }
        } catch (error) {
            console.error("Erreur:", error.response?.data);
            alert("Erreur lors de l'envoi du dossier.");
        } finally {
            setLoading(false);
        }
    };

    // --- VUE RAPPORT PDF (Après soumission) ---
    if (isSubmitted) {
        return (
            <div className="print-wrapper" style={pdfContainer}>
                <style>{`
                    @media print {
                        body * { visibility: hidden; }
                        .printable-content, .printable-content * { visibility: visible; }
                        .printable-content { position: absolute; left: 0; top: 0; width: 100%; }
                        .no-print { display: none !important; }
                        .photo-item { page-break-inside: avoid; break-inside: avoid; }
                    }
                `}</style>

                <div className="no-print" style={navOverlay}>
                    <button onClick={() => window.print()} style={primaryAction}>🖨️ Imprimer</button>
                    <button onClick={() => window.location.href='/client/dashboard'} style={secondaryAction}>RETOUR ACCUEIL</button>
                </div>

                <div className="printable-content" style={documentSheet}>
                    <div style={docHeader}>
                        <div style={{ textAlign: 'left' }}>
                            <img src="/images/logo.png" alt="Logo" style={{ height: '50px', marginBottom: '10px' }} />
                            <p style={docSub}>Expertise Numérique & Gestion des Sinistres</p>
                            <p style={docSub}>Safi, Maroc | Document Certifié</p>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                            <h1 style={docTitle}>RÉCÉPISSÉ DE DÉCLARATION</h1>
                            <div style={refBadge}>Réf: #SIN-{sinistreData?.id || 'NO-ID'}</div>
                            <p style={docDate}>Émis le : {new Date().toLocaleDateString('fr-FR')}</p>
                        </div>
                    </div>

                    <div style={mainDivider}></div>

                    <div style={contentSection}>
                        <h3 style={sectionTitle}>I. RENSEIGNEMENTS SUR L'ÉVÉNEMENT</h3>
                        <div style={infoGrid}>
                            <div style={infoBox}><span style={infoLabel}>NATURE :</span> {formData.type_accident}</div>
                            <div style={infoBox}><span style={infoLabel}>DATE :</span> {formData.date_accident}</div>
                            <div style={infoBox}><span style={infoLabel}>HEURE :</span> {formData.heure_accident}</div>
                            <div style={infoBox}><span style={infoLabel}>VILLE :</span> {formData.ville}</div>
                            <div style={infoBoxFull}><span style={infoLabel}>LOCALISATION :</span> {formData.lieu_precis}</div>
                            <div style={infoBox}><span style={infoLabel}>POLICE :</span> {formData.police}</div>
                            <div style={infoBox}><span style={infoLabel}>STATUT :</span> <strong style={{color: '#0056A6'}}>DOSSIER OUVERT</strong></div>
                        </div>
                    </div>

                    <div style={contentSection}>
                        <h3 style={sectionTitle}>II. DÉCLARATION DES CIRCONSTANCES</h3>
                        <div style={descriptionBox}>{formData.description}</div>
                    </div>

                    <div style={contentSection}>
                        <h3 style={sectionTitle}>III. PIÈCES JOINTES (PHOTOS DE PREUVE)</h3>
                        <div style={photoGrid}>
                            {previewUrls.map((url, i) => (
                                <div key={i} className="photo-item" style={photoContainer}>
                                    <img src={url} alt={`Preuve ${i+1}`} style={photoImg} />
                                    <div style={photoLabel}>PIÈCE_JOINTE_N°{i+1}</div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div style={footerSignature}>
                        <div style={sigColumn}>
                            <p style={sigTitle}>Signature de l'Assuré</p>
                            <div style={sigArea}>Certifié sur l'honneur</div>
                        </div>
                        <div style={sigColumn}>
                            <p style={sigTitle}>Cachet de l'Agence</p>
                            <div style={stampBox}></div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div style={pageContainer}>
            <div style={headerSection}>
                <h1 style={titleFigma}>Déclarer un sinistre</h1>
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
                    {step === 1 && (
                        <div>
                            <h3 style={sectionTitleWeb}>1. Informations Générales</h3>
                            
                            {/* AJOUT DU SELECT TYPE ACCIDENT */}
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
                                    <option value="Autre">Autre</option>
                                </select>
                            </div>

                            <div style={row}>
                                <div style={col}><label style={label}>Date *</label><input type="date" name="date_accident" onChange={handleChange} style={input} required /></div>
                                <div style={col}><label style={label}>Heure *</label><input type="time" name="heure_accident" onChange={handleChange} style={input} required /></div>
                            </div>
                            <div style={group}><label style={label}>Lieu (Auto-détecté)</label><input type="text" name="lieu_precis" value={formData.lieu_precis} onChange={handleChange} style={input} /></div>
                            <div style={row}>
                                <div style={col}><label style={label}>Ville</label><input type="text" name="ville" value={formData.ville} onChange={handleChange} style={input} /></div>
                                <div style={col}>
                                    <label style={label}>Police présente ?</label>
                                    <select name="police" onChange={handleChange} style={input}>
                                        <option value="Non">Non</option>
                                        <option value="Oui">Oui</option>
                                    </select>
                                </div>
                            </div>
                            <button type="button" onClick={() => setStep(2)} style={submitBtn}>SUIVANT</button>
                        </div>
                    )}

                    {step === 2 && (
                        <div>
                            <h3 style={sectionTitleWeb}>2. Description des faits</h3>
                            <textarea name="description" rows="6" placeholder="Décrivez l'accident..." onChange={handleChange} style={textarea} required></textarea>
                            <div style={row}>
                                <button type="button" onClick={() => setStep(1)} style={backBtn}>RETOUR</button>
                                <button type="button" onClick={() => setStep(3)} style={submitBtn}>SUIVANT</button>
                            </div>
                        </div>
                    )}

                    {step === 3 && (
                        <div>
                            <h3 style={sectionTitleWeb}>3. Photos du sinistre</h3>
                            <div onClick={() => fileInputRef.current.click()} style={uploadArea}>
                                {photos.length > 0 ? (
                                    <div style={{display: 'flex', gap: '8px', flexWrap: 'wrap', justifyContent: 'center'}}>
                                        {previewUrls.map((url, i) => (
                                            <div key={i} style={{position: 'relative'}}>
                                                <img src={url} alt="preview" style={thumb} />
                                                <button type="button" onClick={(e) => { e.stopPropagation(); removePhoto(i); }} style={removeBtnStyle}>×</button>
                                            </div>
                                        ))}
                                    </div>
                                ) : <p>Cliquez pour ajouter des photos de preuves</p>}
                            </div>
                            <input type="file" multiple ref={fileInputRef} onChange={handleFileChange} style={{display:'none'}} />
                            <div style={row}>
                                <button type="button" onClick={() => setStep(2)} style={backBtn}>RETOUR</button>
                                <button type="submit" disabled={loading} style={submitBtn}>
                                    {loading ? "ENVOI EN COURS..." : "VALIDER LA DÉCLARATION"}
                                </button>
                            </div>
                        </div>
                    )}
                </form>
            </div>
        </div>
    );
};

// --- STYLES ---
const pdfContainer = { padding: '30px', backgroundColor: '#F4F7FA', minHeight: '100vh' };
const documentSheet = { backgroundColor: 'white', maxWidth: '850px', margin: '0 auto', padding: '40px', border: '1px solid #E2E8F0', borderRadius: '8px', boxShadow: '0 10px 25px rgba(0,0,0,0.1)' };
const navOverlay = { maxWidth: '850px', margin: '0 auto 20px', display: 'flex', gap: '15px' };
const photoGrid = { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginTop: '15px' };
const photoContainer = { border: '1px solid #E2E8F0', padding: '10px', borderRadius: '8px', textAlign: 'center', backgroundColor: '#FFFFFF' };
const photoImg = { width: '100%', height: '250px', objectFit: 'contain', backgroundColor: '#F8FAFC', borderRadius: '4px', marginBottom: '8px' };
const photoLabel = { fontSize: '10px', fontWeight: 'bold', color: '#64748B', textTransform: 'uppercase' };
const docHeader = { display: 'flex', justifyContent: 'space-between', marginBottom: '20px' };
const docSub = { fontSize: '11px', color: '#64748B', margin: 0 };
const docTitle = { fontSize: '20px', color: '#0056A6', margin: 0, fontWeight: 'bold' };
const refBadge = { backgroundColor: '#F1F5F9', padding: '5px 12px', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold', marginTop: '10px', display:'inline-block' };
const docDate = { fontSize: '11px', color: '#64748B' };
const mainDivider = { height: '3px', backgroundColor: '#0056A6', margin: '20px 0' };
const contentSection = { marginBottom: '30px' };
const sectionTitle = { fontSize: '14px', fontWeight: 'bold', color: '#1E293B', borderBottom: '1px solid #E2E8F0', paddingBottom: '5px', marginBottom: '15px' };
const infoGrid = { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' };
const infoBox = { padding: '10px', backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0', fontSize: '12px' };
const infoBoxFull = { ...infoBox, gridColumn: 'span 2' };
const infoLabel = { fontWeight: 'bold', color: '#64748B', marginRight: '5px' };
const descriptionBox = { padding: '15px', backgroundColor: '#FAFAFA', border: '1px dashed #CCC', fontSize: '13px', fontStyle: 'italic', lineHeight: '1.6' };
const footerSignature = { display: 'flex', justifyContent: 'space-between', marginTop: '40px' };
const sigColumn = { width: '40%', textAlign: 'center' };
const sigTitle = { fontSize: '12px', fontWeight: 'bold', marginBottom: '40px' };
const sigArea = { fontSize: '10px', borderTop: '1px solid #CCC', paddingTop: '5px' };
const stampBox = { border: '2px solid #0056A6', minHeight: '60px', width: '120px', margin: '0 auto', transform: 'rotate(-5deg)', borderRadius: '4px' };
const primaryAction = { backgroundColor: '#0056A6', color: 'white', padding: '12px 25px', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontSize: '14px' };
const secondaryAction = { ...primaryAction, backgroundColor: '#64748B' };
const pageContainer = { padding: '40px', backgroundColor: '#F8FAFC', minHeight: '100vh' };
const headerSection = { textAlign: 'center', marginBottom: '30px' };
const titleFigma = { fontSize: '24px', color: '#1E293B' };
const stepperFigma = { display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '10px' };
const activeStep = { width: '30px', height: '30px', borderRadius: '50%', backgroundColor: '#0056A6', color: 'white', display: 'flex', justifyContent: 'center', alignItems: 'center', fontWeight: 'bold' };
const inactiveStep = { ...activeStep, backgroundColor: '#E2E8F0', color: '#64748B' };
const lineFigma = { width: '40px', height: '2px', backgroundColor: '#E2E8F0' };
const formCardFigma = { backgroundColor: 'white', padding: '30px', borderRadius: '15px', maxWidth: '600px', margin: '0 auto', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' };
const sectionTitleWeb = { fontSize: '16px', color: '#0056A6', marginBottom: '15px', fontWeight: 'bold' };
const input = { width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #E2E8F0', marginBottom: '10px', boxSizing: 'border-box' };
const textarea = { ...input, resize: 'none' };
const label = { fontSize: '13px', color: '#64748B', display: 'block', marginBottom: '5px' };
const row = { display: 'flex', gap: '10px' };
const col = { flex: 1 };
const group = { marginBottom: '10px' };
const uploadArea = { border: '2px dashed #0056A6', padding: '30px', borderRadius: '10px', textAlign: 'center', cursor: 'pointer', backgroundColor: '#F0F7FF' };
const thumb = { width: '60px', height: '60px', borderRadius: '5px', objectFit: 'cover' };
const removeBtnStyle = { position: 'absolute', top: '-5px', right: '-5px', backgroundColor: '#FF4D4F', color: 'white', border: 'none', borderRadius: '50%', width: '20px', height: '20px', cursor: 'pointer', fontSize: '12px' };
const submitBtn = { width: '100%', padding: '14px', backgroundColor: '#0056A6', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', marginTop: '15px', fontWeight: 'bold' };
const backBtn = { ...submitBtn, backgroundColor: '#64748B' };

export default DeclareSinistre;
