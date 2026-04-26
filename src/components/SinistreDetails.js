import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api/axios';
import Sidebar from './Sidebar';
import { 
    FaFileDownload, FaMapMarkerAlt, FaCalendarAlt, 
    FaCarCrash, FaUser, FaArrowLeft, FaCheckCircle, 
    FaTimesCircle, FaClock, FaFlagCheckered, FaSearchPlus 
} from 'react-icons/fa';

const DetailsSinistre = () => {
    const { id } = useParams();
    const [sinistre, setSinistre] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    
    // État pour gérer la photo agrandie
    const [selectedPhoto, setSelectedPhoto] = useState(null);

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

    const handleTraitement = async (nouveauStatut) => {
        if (!window.confirm(`Voulez-vous vraiment passer ce dossier en statut "${nouveauStatut}" ?`)) return;

        setIsSubmitting(true);
        try {
            await api.put(`employe/sinistre/${id}/statut`, {
                statut: nouveauStatut
            });
            
            setSinistre({ ...sinistre, statut: nouveauStatut });
            alert("Statut mis à jour avec succès !");
        } catch (err) {
            console.error("Erreur mise à jour:", err);
            alert("Erreur lors de la mise à jour du statut.");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDownloadPDF = async () => {
        try {
            const response = await api.get(`employe/sinistre/${id}/export-pdf`, {
                responseType: 'blob', 
            });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `Dossier_SIN_${id}.pdf`);
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);
        } catch (err) {
            console.error("Erreur PDF:", err);
            alert("Impossible de générer le PDF.");
        }
    };

    if (loading) return <div style={loader}>Chargement du dossier...</div>;
    if (!sinistre) return <div style={{padding: '20px'}}>Dossier introuvable.</div>;

    return (
        <div style={pageContainer}>
            <Sidebar role="employe" />
            
            <main style={mainContent}>
                <Link to="/employe/dashboard" style={backLink}>
                    <FaArrowLeft /> Retour au tableau de bord
                </Link>

                <header style={header}>
                    <div>
                        <h2 style={title}>Dossier SIN-2026-00{sinistre.id}</h2>
                        <span style={statusBadge(sinistre.statut)}>{sinistre.statut || 'En cours'}</span>
                    </div>
                    <button onClick={handleDownloadPDF} style={btnDownload}>
                        <FaFileDownload /> Télécharger la Fiche (PDF)
                    </button>
                </header>

                <div style={contentGrid}>
                    <div style={infoColumn}>
                        <section style={card}>
                            <h3 style={sectionTitle}><FaUser /> Informations Client</h3>
                            <p style={dataLine}><strong>Nom :</strong> {sinistre.client?.name || 'Inconnu'}</p>
                            <p style={dataLine}><strong>N° Police :</strong> {sinistre.client?.num_police || 'Non renseigné'}</p>
                            <p style={dataLine}><strong>Téléphone :</strong> {sinistre.client?.telephone || sinistre.client?.phone || 'Non renseigné'}</p>
                            <p style={dataLine}><strong>Email :</strong> {sinistre.client?.email}</p>
                        </section>

                        <section style={card}>
                            <h3 style={sectionTitle}>⚙️ Traitement du dossier</h3>
                            <div style={btnActionGrid}>
                                <button onClick={() => handleTraitement('en cours')} disabled={isSubmitting || sinistre.statut === 'en cours'} style={btnEnCours}>
                                    <FaClock /> En cours
                                </button>
                                <button onClick={() => handleTraitement('valide')} disabled={isSubmitting || sinistre.statut === 'valide'} style={btnApprove}>
                                    <FaCheckCircle /> Valider
                                </button>
                                <button onClick={() => handleTraitement('rejete')} disabled={isSubmitting || sinistre.statut === 'rejete'} style={btnReject}>
                                    <FaTimesCircle /> Rejeter
                                </button>
                                <button onClick={() => handleTraitement('termine')} disabled={isSubmitting || sinistre.statut === 'termine'} style={btnTermine}>
                                    <FaFlagCheckered /> Terminé
                                </button>
                            </div>
                        </section>

                        <section style={card}>
                            <h3 style={sectionTitle}><FaCarCrash /> Détails du Sinistre</h3>
                            <p style={dataLine}><FaCalendarAlt /> <strong>Date :</strong> {sinistre.date_accident}</p>
                            <p style={dataLine}><FaMapMarkerAlt /> <strong>Lieu :</strong> {sinistre.ville} ({sinistre.lieu_precis || 'Lieu non précisé'})</p>
                            <p style={dataLine}><strong>Type :</strong> {sinistre.type_accident}</p>
                            <div style={descriptionBox}>
                                <strong>Description :</strong>
                                <p style={{marginTop: '5px', lineHeight: '1.5'}}>{sinistre.description || 'Aucune description fournie.'}</p>
                            </div>
                        </section>
                    </div>

                    <div style={photoColumn}>
                        <h3 style={sectionTitle}>Photos de preuve (Cliquez pour agrandir)</h3>
                        <div style={photoGrid}>
                            {sinistre.photos && sinistre.photos.length > 0 ? (
                                sinistre.photos.map((photo, index) => (
                                    <div 
                                        key={index} 
                                        style={photoWrapper}
                                        onClick={() => setSelectedPhoto(`http://127.0.0.1:8000/storage/${photo.path}`)}
                                    >
                                        <img 
                                            src={`http://127.0.0.1:8000/storage/${photo.path}`} 
                                            alt="Preuve" 
                                            style={imgStyle} 
                                        />
                                        <div style={imgOverlay}>
                                            <FaSearchPlus /> Photo {index + 1}
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <p style={noPhoto}>Aucune photo jointe au dossier.</p>
                            )}
                        </div>
                    </div>
                </div>
            </main>

            {/* MODAL POUR L'AFFICHAGE EN GRAND */}
            {selectedPhoto && (
                <div style={modalOverlay} onClick={() => setSelectedPhoto(null)}>
                    <div style={modalContent} onClick={(e) => e.stopPropagation()}>
                        <button style={closeBtn} onClick={() => setSelectedPhoto(null)}>×</button>
                        <img src={selectedPhoto} alt="Zoom" style={fullImg} />
                    </div>
                </div>
            )}
        </div>
    );
};

// --- STYLES ---
const pageContainer = { display: 'flex', backgroundColor: '#F8FAFC', minHeight: '100vh' };
const mainContent = { flex: 1, padding: '30px', marginLeft: '20px' };
const backLink = { display: 'flex', alignItems: 'center', gap: '8px', color: '#64748B', textDecoration: 'none', fontSize: '14px', fontWeight: '600', marginBottom: '20px', width: 'fit-content' };
const header = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px' };
const title = { fontSize: '24px', fontWeight: '800', color: '#1E293B', margin: 0 };
const btnDownload = { backgroundColor: '#0056A6', color: 'white', border: 'none', padding: '12px 20px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '10px' };
const contentGrid = { display: 'grid', gridTemplateColumns: '400px 1fr', gap: '25px' };
const infoColumn = { display: 'flex', flexDirection: 'column', gap: '20px' };
const card = { backgroundColor: 'white', padding: '20px', borderRadius: '12px', border: '1px solid #E2E8F0', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' };
const sectionTitle = { fontSize: '16px', fontWeight: '700', color: '#0056A6', borderBottom: '1px solid #F1F5F9', paddingBottom: '10px', marginBottom: '15px', display: 'flex', alignItems: 'center', gap: '8px' };
const dataLine = { margin: '10px 0', fontSize: '14px', color: '#334155' };
const descriptionBox = { marginTop: '15px', padding: '15px', backgroundColor: '#F8FAFC', borderRadius: '8px', fontSize: '14px', color: '#475569' };
const photoColumn = { backgroundColor: 'white', padding: '25px', borderRadius: '12px', border: '1px solid #E2E8F0' };
const photoGrid = { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '15px' };

const photoWrapper = { 
    position: 'relative', 
    borderRadius: '10px', 
    overflow: 'hidden', 
    border: '1px solid #E2E8F0', 
    height: '220px',
    cursor: 'zoom-in',
    transition: 'all 0.3s ease'
};

const imgStyle = { width: '100%', height: '100%', objectFit: 'cover' };
const imgOverlay = { 
    position: 'absolute', bottom: 0, width: '100%', 
    backgroundColor: 'rgba(0,0,0,0.6)', color: 'white', 
    padding: '8px', fontSize: '12px', textAlign: 'center',
    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px'
};

const btnActionGrid = { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' };
const btnBase = { padding: '12px', borderRadius: '8px', border: 'none', cursor: 'pointer', fontWeight: 'bold', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontSize: '13px' };

const btnEnCours = { ...btnBase, backgroundColor: '#64748B', color: 'white' };
const btnApprove = { ...btnBase, backgroundColor: '#10B981', color: 'white' };
const btnReject = { ...btnBase, backgroundColor: '#EF4444', color: 'white' };
const btnTermine = { ...btnBase, backgroundColor: '#0056A6', color: 'white' };

// --- STYLES MODAL ---
const modalOverlay = {
    position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh',
    backgroundColor: 'rgba(0, 0, 0, 0.9)', display: 'flex',
    justifyContent: 'center', alignItems: 'center', zIndex: 2000, cursor: 'zoom-out'
};
const modalContent = { position: 'relative', maxWidth: '90%', maxHeight: '90%' };
const fullImg = { maxWidth: '100%', maxHeight: '85vh', borderRadius: '5px', cursor: 'default' };
const closeBtn = {
    position: 'absolute', top: '-50px', right: '0', background: 'none',
    border: 'none', color: 'white', fontSize: '40px', cursor: 'pointer'
};

const statusBadge = (statut) => {
    let colors = { bg: '#FEF3C7', text: '#92400E' }; 
    if (statut === 'valide') colors = { bg: '#DCFCE7', text: '#166534' };
    if (statut === 'rejete') colors = { bg: '#FEE2E2', text: '#991B1B' };
    if (statut === 'termine') colors = { bg: '#DBEAFE', text: '#1E40AF' };

    return {
        display: 'inline-block', marginTop: '8px', padding: '4px 12px',
        backgroundColor: colors.bg, color: colors.text,
        borderRadius: '6px', fontSize: '12px', fontWeight: 'bold', textTransform: 'capitalize'
    };
};

const loader = { display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', color: '#64748B' };
const noPhoto = { color: '#94A3B8', textAlign: 'center', gridColumn: '1 / -1', padding: '40px', border: '1px dashed #E2E8F0', borderRadius: '10px' };

export default DetailsSinistre;