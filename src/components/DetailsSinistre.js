import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import Sidebar from './Sidebar';
import { 
    FaArrowLeft, FaDownload, FaInfoCircle, FaMapMarkerAlt, 
    FaCalendarAlt, FaClock, FaMap, FaFileImage, FaTrash 
} from 'react-icons/fa';

const DetailsSinistre = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [sinistre, setSinistre] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDetails = async () => {
            try {
                const response = await api.get(`client/sinistres/${id}`);
                setSinistre(response.data);
                setLoading(false);
            } catch (error) {
                console.error("Erreur lors de la récupération :", error);
                setLoading(false);
            }
        };
        fetchDetails();
    }, [id]);

    // --- NOUVELLE FONCTION POUR LA PRÉVISUALISATION ---
  const previewPhoto = async (path) => {
    try {
        const response = await api.get(
            `/photos/download?path=${encodeURIComponent(path)}&preview=1`,
            {
                responseType: "blob" // Très important
            }
        );

        // On récupère le type de contenu depuis les headers de la réponse
        // (souvent 'image/jpeg' ou 'image/png')
        const contentType = response.headers['content-type'];

        // On crée un nouveau Blob en forçant le type MIME
        const blob = new Blob([response.data], { type: contentType || 'image/jpeg' });
        
        const url = window.URL.createObjectURL(blob);
        
        // On ouvre dans un nouvel onglet
        window.open(url, "_blank");

        // Optionnel : Nettoyage de la mémoire après 5 minutes
        setTimeout(() => window.URL.revokeObjectURL(url), 300000);

    } catch (error) {
        console.error("Erreur image:", error);
        alert("Impossible d'afficher l'aperçu de l'image.");
    }
};

    const handleDownloadPDF = async () => {
        try {
            const response = await api.get(`client/sinistres/${id}/pdf`, { responseType: 'blob' });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `Recapitulatif_Sinistre_${id}.pdf`);
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (error) { console.error("Erreur PDF:", error); }
    };

    const handleDelete = async () => {
        if (!window.confirm("Êtes-vous sûr de vouloir supprimer ce sinistre ? Cette action est irréversible.")) return;
        try {
            await api.delete(`/sinistres/${id}`);
            alert("Sinistre supprimé avec succès.");
            navigate('/client/mes-sinistres');
        } catch (error) {
            console.error("Erreur suppression:", error);
            alert("Erreur lors de la suppression du sinistre.");
        }
    };

    if (loading || !sinistre) return <div style={loadingText}>Chargement du dossier en cours...</div>;

    return (
        <div style={pageContainer}>
            <Sidebar />
            <main style={mainContent}>
                <div style={headerTop}>
                    <button onClick={() => navigate(-1)} style={backBtn}>
                        <FaArrowLeft size={18} />
                    </button>
                    <div style={headerTitles}>
                        <h1 style={mainTitle}>Détails du sinistre</h1>
                        <span style={refText}>
                            SIN-{sinistre.created_at ? new Date(sinistre.created_at).getFullYear() : '2026'}-{sinistre.id.toString().padStart(3, '0')}
                        </span>
                    </div>
                    <button style={btnBlue} onClick={handleDownloadPDF}>
                        <FaDownload /> Télécharger
                    </button>
                </div>

                <div style={contentGrid}>
                    <div style={leftCol}>
                        <div style={typeAccidentCard}>
                            <div style={iconCircleBlue}>
                                <FaInfoCircle size={24} color="#0056A6" />
                            </div>
                            <div style={{ flex: 1 }}>
                                <h2 style={cardTypeTitle}>{sinistre.type_accident || "Accident de circulation"}</h2>
                                <div style={metaRow}>
                                    <span style={metaItem}>
                                        <FaCalendarAlt /> {sinistre.date_accident ? new Date(sinistre.date_accident).toLocaleDateString() : 'N/A'}
                                    </span>
                                    <span style={metaItem}><FaClock /> {sinistre.heure_accident || '--:--'}</span>
                                    <span style={metaItem}><FaMapMarkerAlt /> {sinistre.ville || 'Safi'}</span>
                                </div>
                            </div>
                            <span style={statusBadge}>{sinistre.statut || 'En cours'}</span>
                        </div>

                        <div style={sectionWhite}>
                            <h3 style={sectionTitle}>Description de l'accident</h3>
                            <p style={sectionText}>{sinistre.description || "Aucune description fournie."}</p>
                            <div style={lieuPrecisBox}>
                                <FaMap /> <strong>Lieu précis détecté :</strong> {sinistre.lieu_precis || "Non spécifié"}
                            </div>
                        </div>

                        <div style={sectionWhite}>
                            <h3 style={sectionTitle}>Informations complémentaires</h3>
                            <div style={infoRow}>
                                <div style={infoBlock}>
                                    <label style={infoLabel}>Police présente ?</label>
                                    <div style={infoValue}>{sinistre.police || 'Non'}</div>
                                </div>
                                {sinistre.latitude && sinistre.longitude && (
                                    <div style={infoBlock}>
                                        <label style={infoLabel}>Coordonnées GPS</label>
                                        <div style={infoValue}>
                                            {Number(sinistre.latitude).toFixed(4)}, {Number(sinistre.longitude).toFixed(4)}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div style={sectionWhite}>
                            <h3 style={sectionTitle}>Documents joints</h3>
                            <div style={docList}>
                                {sinistre.photos?.length > 0 ? (
                                    sinistre.photos.map((p, i) => (
                                        <div key={i} style={docItem}>
                                            <div style={docIconBox}><FaFileImage color="#0056A6" size={18} /></div>
                                            <div style={{flex: 1}}>
                                                <div style={docNameText}>Photo des dégâts #{i+1}</div>
                                                <div style={docSizeText}>JPG • Image</div>
                                            </div>
                                            {/* BOUTON MODIFIÉ ICI */}
                                            <button 
                                                onClick={() => previewPhoto(p.path)} 
                                                style={{...viewBtn, border: 'none', cursor: 'pointer'}}
                                            >
                                                Voir
                                            </button>
                                        </div>
                                    ))
                                ) : (
                                    <p style={sectionText}>Aucune photo jointe.</p>
                                )}
                            </div>
                        </div>
                    </div>

                    <div style={rightCol}>
                        <div style={sectionWhite}>
                            <h3 style={sectionTitle}>Statut actuel</h3>
                            <div style={statusContainer}>
                                <div style={statusTextBadge}>{sinistre.statut}</div>
                                <p style={statusDateText}>
                                    Dernière mise à jour : {sinistre.updated_at ? new Date(sinistre.updated_at).toLocaleDateString() : '--/--/----'}
                                </p>
                            </div>
                        </div>

                        <div style={actionCard}>
                            <h3 style={sectionTitle}>Actions</h3>
                            <button style={btnEdit} onClick={() => navigate(`/client/modifier-sinistre/${id}`)}>
                                ✏️ Modifier la déclaration
                            </button>
                            <button style={btnDelete} onClick={handleDelete}>
                                <FaTrash /> Supprimer le sinistre
                            </button>
                        </div>

                        <div style={helpCard}>
                            <h3 style={helpTitle}>Besoin d'aide ?</h3>
                            <p style={helpText}>Vous pouvez modifier votre déclaration à tout moment ou contacter notre support.</p>
                            <button style={btnHelp} onClick={() => navigate('/client/contact')}>Contacter le support</button>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

// --- STYLES (Inchangés) ---
const pageContainer = { display: 'flex', backgroundColor: '#F5F7FA', minHeight: '100vh' };
const mainContent = { flex: 1, padding: '30px 40px', marginLeft: '250px' };
const headerTop = { display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '30px' };
const headerTitles = { flex: 1 };
const mainTitle = { fontSize: '26px', fontWeight: '800', color: '#1E293B', margin: 0 };
const refText = { color: '#94A3B8', fontSize: '14px', marginTop: '5px', display: 'block' };
const btnBlue = { padding: '12px 20px', backgroundColor: '#0056A6', color: 'white', border: 'none', borderRadius: '10px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '10px', fontWeight: '600' };
const backBtn = { background: 'none', border: 'none', cursor: 'pointer', color: '#64748B' };
const contentGrid = { display: 'flex', gap: '25px' };
const leftCol = { flex: 2, display: 'flex', flexDirection: 'column', gap: '25px' };
const rightCol = { flex: 1, display: 'flex', flexDirection: 'column', gap: '25px' };
const typeAccidentCard = { backgroundColor: '#EFF6FF', padding: '30px', borderRadius: '16px', display: 'flex', alignItems: 'center', gap: '20px', border: '1px solid #DBEAFE' };
const iconCircleBlue = { width: '55px', height: '55px', backgroundColor: 'white', borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 4px rgba(0,0,0,0.03)' };
const cardTypeTitle = { fontSize: '22px', fontWeight: '800', margin: 0, color: '#1E293B' };
const metaRow = { display: 'flex', gap: '25px', fontSize: '14px', color: '#64748B', marginTop: '10px' };
const metaItem = { display: 'flex', alignItems: 'center', gap: '8px' };
const statusBadge = { backgroundColor: '#FEF9C3', color: '#854D0E', padding: '8px 20px', borderRadius: '20px', fontWeight: '700', fontSize: '12px', marginLeft: 'auto' };
const sectionWhite = { backgroundColor: 'white', padding: '30px', borderRadius: '16px', border: '1px solid #F1F5F9' };
const sectionTitle = { fontSize: '16px', fontWeight: '700', marginBottom: '20px', color: '#1E293B' };
const sectionText = { color: '#64748B', fontSize: '14px', lineHeight: '1.6', margin: '0 0 15px 0' };
const lieuPrecisBox = { marginTop: '15px', padding: '15px', backgroundColor: '#F8FAFC', borderRadius: '10px', border: '1px dashed #CBD5E1', fontSize: '13px', color: '#1E293B', display: 'flex', alignItems: 'center', gap: '10px' };
const infoRow = { display: 'flex', gap: '50px' };
const infoBlock = { display: 'flex', flexDirection: 'column', gap: '6px' };
const infoLabel = { fontSize: '12px', color: '#94A3B8' };
const infoValue = { fontSize: '15px', fontWeight: '700', color: '#1E293B' };
const docList = { display: 'flex', flexDirection: 'column', gap: '12px' };
const docItem = { display: 'flex', alignItems: 'center', padding: '15px', border: '1px solid #F1F5F9', borderRadius: '12px', gap: '15px' };
const docIconBox = { width: '42px', height: '42px', backgroundColor: '#F8FAFC', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center' };
const docNameText = { fontSize: '14px', fontWeight: '700', color: '#1E293B' };
const docSizeText = { fontSize: '12px', color: '#94A3B8' };
const viewBtn = { backgroundColor: '#0056A6', color: 'white', textDecoration: 'none', padding: '6px 15px', borderRadius: '8px', fontSize: '12px', fontWeight: '600' };
const statusContainer = { textAlign: 'center', padding: '10px 0' };
const statusTextBadge = { backgroundColor: '#DBEAFE', color: '#1E40AF', padding: '10px 25px', borderRadius: '25px', fontWeight: '800', fontSize: '14px', display: 'inline-block' };
const statusDateText = { fontSize: '12px', color: '#94A3B8', marginTop: '12px' };
const helpCard = { backgroundColor: '#0056A6', padding: '30px', borderRadius: '16px', color: 'white' };
const helpTitle = { margin: '0 0 12px 0', fontSize: '18px', fontWeight: '700' };
const helpText = { fontSize: '13px', opacity: 0.9, marginBottom: '25px', lineHeight: '1.5' };
const btnHelp = { width: '100%', padding: '12px', borderRadius: '10px', border: 'none', backgroundColor: 'white', color: '#0056A6', fontWeight: '700', cursor: 'pointer' };
const loadingText = { textAlign: 'center', marginTop: '100px', fontSize: '16px', color: '#64748B' };
const actionCard = { backgroundColor: 'white', padding: '30px', borderRadius: '16px', border: '1px solid #F1F5F9', display: 'flex', flexDirection: 'column', gap: '15px' };
const btnEdit = { width: '100%', padding: '12px', borderRadius: '10px', border: '2px solid #0056A6', backgroundColor: 'white', color: '#0056A6', fontWeight: '700', cursor: 'pointer', fontSize: '14px' };
const btnDelete = { width: '100%', padding: '12px', borderRadius: '10px', border: '2px solid #EF4444', backgroundColor: 'white', color: '#EF4444', fontWeight: '700', cursor: 'pointer', fontSize: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' };

export default DetailsSinistre;