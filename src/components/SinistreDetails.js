import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api/axios';
import Sidebar from './Sidebar';
import { 
    FaFileDownload, FaMapMarkerAlt, FaCalendarAlt, 
    FaCarCrash, FaUser, FaArrowLeft, FaCheckCircle, 
    FaTimesCircle, FaClock, FaFlagCheckered, FaSearchPlus 
} from 'react-icons/fa';

// Petit composant interne pour gérer l'affichage sécurisé de la miniature sans changer le reste
const SecureImage = ({ path, getSecurePreview, style, index }) => {
    const [source, setSource] = useState(null);

    useEffect(() => {
        const load = async () => {
            const url = await getSecurePreview(path);
            setSource(url);
        };
        load();
    }, [path]);

    if (!source) return <div style={{...style, backgroundColor: '#eee'}}>...</div>;

    return (
        <img 
            src={source}
            alt={`Preuve ${index}`}
            style={style}
        />
    );
};

const DetailsSinistre = () => {
    const { id } = useParams();
    const [sinistre, setSinistre] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [experts, setExperts] = useState([]);
    const [selectedExpert, setSelectedExpert] = useState(null);
    const [assignLoading, setAssignLoading] = useState(false);
    const [selectedPhoto, setSelectedPhoto] = useState(null);

    const baseURL = api.defaults.baseURL.replace('/api', '') + '/';

    // --- FONCTION DE PRÉVISUALISATION SÉCURISÉE ---
    const getSecurePreview = async (path) => {
        try {
            const response = await api.get(
                `/photos/download?path=${encodeURIComponent(path)}&preview=1`,
                { responseType: "blob" }
            );
            const contentType = response.headers['content-type'];
            const url = window.URL.createObjectURL(new Blob([response.data], { type: contentType }));
            return url;
        } catch (error) {
            console.error("Erreur chargement image:", error);
            return null;
        }
    };

    // Pour ouvrir la photo dans le modal
    const handlePhotoClick = async (path) => {
        const url = await getSecurePreview(path);
        if (url) setSelectedPhoto(url);
    };

    useEffect(() => {
        const fetchDetails = async () => {
            try {
                const res = await api.get(`employe/sinistre/${id}`);
                setSinistre(res.data);
                setLoading(false);
            } catch (err) {
                console.error("Erreur détails:", err);
                setLoading(false);
            }
        };
        fetchDetails();
    }, [id]);

    useEffect(() => {
        const fetchExperts = async () => {
            try {
                const res = await api.get('/employe/experts');
                setExperts(res.data);
            } catch (err) {
                console.error("Erreur liste experts:", err);
            }
        };
        fetchExperts();
    }, []);

    const handleTraitement = async (nouveauStatut) => {
        if (!window.confirm(`Voulez-vous vraiment passer ce dossier en statut "${nouveauStatut}" ?`)) return;
        setIsSubmitting(true);
        try {
            await api.put(`employe/sinistre/${id}/statut`, { statut: nouveauStatut });
            setSinistre({ ...sinistre, statut: nouveauStatut });
            alert("Statut mis à jour avec succès !");
        } catch (err) {
            console.error("Erreur mise à jour:", err);
            alert("Erreur lors de la mise à jour du statut.");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleAssignExpert = () => {
        if (!selectedExpert) return;
        const expertName = experts.find(e => e.id === selectedExpert)?.name || 'Inconnu';
        if (!window.confirm(`Assigner ce sinistre à l'expert "${expertName}" ?`)) return;
        
        setAssignLoading(true);
        api.put(`/employe/sinistres/${id}/assign-expert`, {
            expert_id: selectedExpert
        }).then(async (response) => {
            const res = await api.get(`employe/sinistre/${id}`);
            setSinistre(res.data);
            setSelectedExpert(null);
            alert("Expert assigné avec succès !");
        }).catch((err) => {
            console.error("Erreur assignation:", err);
            alert("Erreur lors de l'assignation de l'expert.");
        }).finally(() => {
            setAssignLoading(false);
        });
    };

    const handleDownloadPDF = async () => {
        try {
            const response = await api.get(`employe/sinistre/${id}/export-pdf`, { responseType: 'blob' });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `Dossier_SIN_${id}.pdf`);
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (err) {
            console.error("Erreur PDF:", err);
            alert("Impossible de générer le PDF.");
        }
    };

    const handleDownloadRapport = async () => {
        try {
            const response = await api.get(`employe/sinistre/${id}/export-rapport`, { responseType: 'blob' });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `Rapport_Expertise_SIN_${id}.pdf`);
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (err) {
            console.error("Erreur téléchargement rapport:", err);
            alert("Impossible de générer ou télécharger le rapport d'expertise.");
        }
    };

    if (loading) return <div style={loader}>Chargement du dossier...</div>;
    if (!sinistre) return <div style={{padding: '20px'}}>Dossier introuvable.</div>;

    return (
        <div style={pageContainer}>
            <Sidebar role="employe" />
            <main style={mainContent}>
                <Link to="/employe/dashboard" style={backLink}><FaArrowLeft /> Retour au tableau de bord</Link>
                
                <header style={header}>
                    <div>
                        <h2 style={title}>Dossier SIN-2026-00{sinistre.id}</h2>
                        <span style={statusBadge(sinistre.statut)}>{sinistre.statut || 'en attente'}</span>
                    </div>
                    <div style={{ display: 'flex', gap: '10px' }}>
                        <button onClick={handleDownloadPDF} style={btnDownload}>
                            <FaFileDownload /> Télécharger PDF
                        </button>

                        {(sinistre.statut?.toLowerCase() === 'valide' || sinistre.statut?.toLowerCase() === 'termine') && (
                            <button onClick={handleDownloadRapport} style={btnRapport}>
                                <FaFileDownload /> Télécharger Rapport Expert
                            </button>
                        )}
                    </div>
                </header>

                <div style={contentGrid}>
                    <div style={infoColumn}>
                        <section style={card}>
                            <h3 style={sectionTitle}><FaUser /> Informations Client</h3>
                            <p style={dataLine}><strong>Nom :</strong> {sinistre.client?.name || 'Non renseigné'}</p>
                            <p style={dataLine}><strong>Email :</strong> {sinistre.client?.email}</p>
                            <p style={dataLine}><strong>Téléphone :</strong> {sinistre.client?.telephone || 'Non renseigné'}</p>
                        </section>

                        <section style={card}>
                            <h3 style={sectionTitle}>⚙️ Action sur le dossier</h3>
                            {sinistre.statut?.toLowerCase() === 'en attente' ? (
                                <div style={expertAssignContainer}>
                                    <label style={{fontSize: '13px', marginBottom: '5px', display: 'block'}}>Choisir un expert :</label>
                                    <select 
                                        value={selectedExpert || ''} 
                                        onChange={(e) => setSelectedExpert(Number(e.target.value))}
                                        style={expertSelect}
                                    >
                                        <option value="">-- Sélectionner --</option>
                                        {experts.map(expert => (
                                            <option key={expert.id} value={expert.id}>{expert.name}</option>
                                        ))}
                                    </select>
                                    <button 
                                        onClick={handleAssignExpert} 
                                        disabled={!selectedExpert || assignLoading} 
                                        style={btnAssign}
                                    >
                                        {assignLoading ? 'Assignation...' : 'Confirmer l\'expert'}
                                    </button>
                                </div>
                            ) : (
                                <div style={btnActionGrid}>
                                    <button onClick={() => handleTraitement('termine')} disabled={isSubmitting} style={btnApprove}>
                                        <FaCheckCircle /> Terminé
                                    </button>
                                    <button onClick={() => handleTraitement('rejete')} disabled={isSubmitting} style={btnReject}>
                                        <FaTimesCircle /> Rejeter
                                    </button>
                                </div>
                            )}
                        </section>

                        <section style={card}>
                            <h3 style={sectionTitle}><FaCarCrash /> Détails</h3>
                            <p style={dataLine}><FaCalendarAlt /> {sinistre.date_accident}</p>
                            <p style={dataLine}><FaMapMarkerAlt /> {sinistre.ville}</p>
                            <div style={descriptionBox}>
                                <strong>Description :</strong>
                                <p>{sinistre.description || 'Aucune description.'}</p>
                            </div>
                        </section>
                    </div>

                    <div style={photoColumn}>
                        <h3 style={sectionTitle}><FaSearchPlus /> Photos de preuve</h3>
                        <div style={photoGrid}>
                            {sinistre.photos && sinistre.photos.length > 0 ? (
                                sinistre.photos.map((photo, index) => (
                                    <div 
                                        key={index} 
                                        style={photoWrapper} 
                                        onClick={() => handlePhotoClick(photo.path)}
                                    >
                                        {/* Utilisation du composant SecureImage pour résoudre le problème d'affichage */}
                                        <SecureImage 
                                            path={photo.path} 
                                            getSecurePreview={getSecurePreview} 
                                            style={imgStyle} 
                                            index={index} 
                                        />
                                    </div>
                                ))
                            ) : (
                                <p style={{color: '#94A3B8'}}>Aucune photo jointe.</p>
                            )}
                        </div>
                    </div>
                </div>
            </main>

            {/* Modal de zoom photo - Utilise le Blob généré sécurisé */}
            {selectedPhoto && (
                <div style={modalOverlay} onClick={() => setSelectedPhoto(null)}>
                    <div style={modalContent} onClick={(e) => e.stopPropagation()}>
                        <button style={closeBtn} onClick={() => setSelectedPhoto(null)}>×</button>
                        <img src={selectedPhoto} alt="Agrandissement" style={fullImg} />
                    </div>
                </div>
            )}
        </div>
    );
};

// --- STYLES (Inchangés) ---
const pageContainer = { display: 'flex', backgroundColor: '#F8FAFC', minHeight: '100vh' };
const mainContent = { flex: 1, padding: '30px' };
const backLink = { display: 'flex', alignItems: 'center', gap: '8px', textDecoration: 'none', color: '#64748B', marginBottom: '20px', fontWeight: '600' };
const header = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px' };
const title = { fontSize: '24px', fontWeight: '800', color: '#1E293B', margin: 0 };
const btnDownload = { backgroundColor: '#0056A6', color: 'white', padding: '10px 20px', borderRadius: '8px', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 'bold' };
const btnRapport = { backgroundColor: '#10B981', color: 'white', padding: '10px 20px', borderRadius: '8px', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 'bold' };
const contentGrid = { display: 'grid', gridTemplateColumns: '400px 1fr', gap: '25px' };
const infoColumn = { display: 'flex', flexDirection: 'column', gap: '20px' };
const card = { backgroundColor: 'white', padding: '20px', borderRadius: '12px', border: '1px solid #E2E8F0', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' };
const sectionTitle = { fontSize: '16px', color: '#0056A6', borderBottom: '1px solid #F1F5F9', paddingBottom: '10px', marginBottom: '15px', display: 'flex', alignItems: 'center', gap: '8px' };
const dataLine = { margin: '10px 0', fontSize: '14px', color: '#334155' };
const descriptionBox = { marginTop: '15px', padding: '12px', backgroundColor: '#F8FAFC', borderRadius: '8px', fontSize: '13px' };
const photoColumn = { backgroundColor: 'white', padding: '25px', borderRadius: '12px', border: '1px solid #E2E8F0' };
const photoGrid = { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '15px' };
const photoWrapper = { borderRadius: '10px', overflow: 'hidden', height: '180px', cursor: 'zoom-in', border: '1px solid #E2E8F0' };
const imgStyle = { width: '100%', height: '100%', objectFit: 'cover' };
const btnActionGrid = { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' };
const expertAssignContainer = { backgroundColor: '#F1F5F9', padding: '15px', borderRadius: '8px' };
const expertSelect = { width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #CBD5E1', marginBottom: '10px' };
const btnAssign = { width: '100%', backgroundColor: '#10B981', color: 'white', padding: '10px', borderRadius: '6px', border: 'none', cursor: 'pointer', fontWeight: 'bold' };
const btnApprove = { backgroundColor: '#10B981', color: 'white', border: 'none', padding: '12px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' };
const btnReject = { backgroundColor: '#EF4444', color: 'white', border: 'none', padding: '12px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' };
const modalOverlay = { position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.85)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 };
const modalContent = { position: 'relative', maxWidth: '90%', maxHeight: '90%' };
const fullImg = { maxWidth: '100%', maxHeight: '80vh', borderRadius: '8px' };
const closeBtn = { position: 'absolute', top: '-40px', right: '0', background: 'none', border: 'none', color: 'white', fontSize: '30px', cursor: 'pointer' };
const loader = { textAlign: 'center', marginTop: '100px', fontSize: '18px', color: '#64748B' };

const statusBadge = (statut) => {
    const s = statut?.toLowerCase();
    let bg = '#F1F5F9', text = '#475569';
    if (s === 'en_attente') { bg = '#FFEDD5'; text = '#9A3412'; }
    else if (s === 'en_cours') { bg = '#DBEAFE'; text = '#1E40AF'; }
    else if (s === 'valide') { bg = '#DCFCE7'; text = '#166534'; }
    else if (s === 'rejete') { bg = '#FEE2E2'; text = '#991B1B'; }
    else if (s === 'termine') { bg = '#E2E8F0'; text = '#475569'; }
    return {
        display: 'inline-block', padding: '4px 12px', backgroundColor: bg, color: text,
        borderRadius: '20px', fontSize: '12px', fontWeight: 'bold', textTransform: 'capitalize', marginTop: '5px'
    };
};

export default DetailsSinistre;