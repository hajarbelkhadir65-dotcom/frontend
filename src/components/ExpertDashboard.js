import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import Sidebar from './Sidebar';
import { 
    FaHardHat, FaCarCrash, FaMapMarkerAlt, 
    FaCalendarAlt, FaClipboardList, FaSearch, FaExclamationCircle, FaShieldAlt 
} from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';

const ExpertDashboard = () => {
    const [myAssignments, setMyAssignments] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
    api.get('expert/sinistres')
        .then(res => {
            // Vérification : si res.data est le tableau, on le prend. 
            // Si c'est un objet contenant le tableau, adaptez (ex: res.data.sinistres)
            const data = Array.isArray(res.data) ? res.data : (res.data.data || []);
            setMyAssignments(data);
            setLoading(false);
        })
        .catch(err => {
            console.error("Erreur API:", err);
            setMyAssignments([]); // On remet un tableau vide en cas d'erreur
            setLoading(false);
        });
}, []);

    const filteredMissions = myAssignments.filter((job) => {
        const search = searchTerm.toLowerCase();
        // Correction : On vérifie l'existence des propriétés avant le split/lowercase
        return (
            job.numero_sinistre?.toLowerCase().includes(search) ||
            job.client?.num_police?.toLowerCase().includes(search) || 
            job.client?.name?.toLowerCase().includes(search) ||
            job.ville?.toLowerCase().includes(search)
        );
    });

    // --- FONCTION DE NAVIGATION SÉCURISÉE ---
    const handleNavigate = (sinistre) => {
        // Détection de l'ID : On teste 'id_sinistre' puis 'id'
        const targetId = sinistre.id_sinistre || sinistre.id;
        
        if (targetId) {
            navigate(`/expert/report/${targetId}`);
        } else {
            console.error("Impossible de trouver l'ID du sinistre dans l'objet :", sinistre);
            alert("Erreur : Identifiant du dossier manquant.");
        }
    };

    return (
        <div style={styles.pageContainer}>
            <Sidebar role="expert" />
            
            <main style={styles.mainContent}>
                <div style={styles.contentWrapper}>
                    
                    {/* Header */}
                    <div style={styles.header}>
                        <div>
                            <h1 style={styles.mainTitle}>Tableau de bord Expert</h1>
                            <p style={styles.subTitle}>Analyse technique et chiffrage des dommages</p>
                        </div>
                        <div style={styles.badgeExpert}>
                            <FaHardHat style={{ marginRight: '8px' }} />
                            Expert Agréé
                        </div>
                    </div>

                    {/* Barre de recherche et Statistique */}
                    <div style={styles.topActionRow}>
                        <div style={styles.statCard}>
                            <div style={styles.statInfo}>
                                <span style={styles.statLabel}>Missions</span>
                                <h2 style={styles.statNumber}>{filteredMissions.length}</h2>
                            </div>
                            <div style={styles.statIconBox}>
                                <FaClipboardList size={22} color="#eab308" />
                            </div>
                        </div>
                        
                        <div style={styles.searchBar}>
                            <FaSearch color="#94a3b8" />
                            <input 
                                type="text" 
                                placeholder="Rechercher par N° de police, sinistre ou client..." 
                                style={styles.searchInput} 
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                    </div>

                    <h3 style={styles.sectionTitle}>
                        {searchTerm ? `Résultats pour "${searchTerm}"` : "Missions prioritaires"}
                    </h3>

                    {/* Grille des dossiers */}
                    <div style={styles.contentGrid}>
                        {loading ? (
                            <div style={styles.loader}>Chargement des dossiers...</div>
                        ) : filteredMissions.length > 0 ? (
                            filteredMissions.map(job => (
                                <div 
                                    key={job.id_sinistre || job.id} 
                                    style={styles.jobCard}
                                    onClick={() => handleNavigate(job)}
                                >
                                    <div style={styles.cardHeader}>
                                        <div style={styles.iconCircle}>
                                            <FaCarCrash size={20} color="#0055a4" />
                                        </div>
                                        <span style={styles.sinRef}>{job.numero_sinistre || `#SIN-${job.id}`}</span>
                                    </div>

                                    <h4 style={styles.jobTitle}>{job.type_sinistre || "Accident Automobile"}</h4>
                                    
                                    <div style={styles.infoBox}>
                                        <div style={styles.infoRow}>
                                            <FaShieldAlt style={styles.icon} />
                                            <span style={styles.jobInfo}>Police : <strong>{job.client?.num_police || 'N/A'}</strong></span>
                                        </div>
                                        <div style={styles.infoRow}>
                                            <FaMapMarkerAlt style={styles.icon} />
                                            <span style={styles.jobInfo}>{job.ville}</span>
                                        </div>
                                        <div style={styles.infoRow}>
                                            <FaCalendarAlt style={styles.icon} />
                                            <span style={styles.jobInfo}>Reçu le : {new Date(job.created_at).toLocaleDateString()}</span>
                                        </div>
                                    </div>

                                    <button 
                                        style={styles.btnAction}
                                        onClick={(e) => {
                                            e.stopPropagation(); // Empêche le double clic (bulle)
                                            handleNavigate(job);
                                        }}
                                    >
                                        <FaClipboardList style={{marginRight: '8px'}} />
                                        Rédiger le rapport
                                    </button>
                                </div>
                            ))
                        ) : (
                            <div style={styles.emptyState}>
                                <FaExclamationCircle size={40} style={{marginBottom: '15px'}} />
                                <p>Aucun dossier trouvé pour cette recherche.</p>
                            </div>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
};

// ... gardez vos styles identiques à votre code d'origine ...
const styles = {
pageContainer: { display: 'flex', backgroundColor: '#f1f5f9', minHeight: '100vh' },
    mainContent: { flex: 1, marginLeft: '280px', padding: '40px' }, // Correspond à la largeur de la
    header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px', backgroundColor: 'white', padding: '25px', borderRadius: '20px', boxShadow: '0 2px 10px rgba(0,0,0,0.03)' },
    mainTitle: { fontSize: '26px', color: '#1e293b', fontWeight: '800', margin: 0 },
    subTitle: { color: '#64748b', fontSize: '14px', marginTop: '5px' },
    badgeExpert: { display: 'flex', alignItems: 'center', backgroundColor: '#0055a4', color: 'white', padding: '12px 20px', borderRadius: '12px', fontSize: '14px', fontWeight: 'bold' },
    topActionRow: { display: 'flex', gap: '20px', marginBottom: '30px' },
    statCard: { backgroundColor: 'white', padding: '20px', borderRadius: '18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', minWidth: '200px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' },
    statNumber: { fontSize: '32px', fontWeight: '800', color: '#1e293b', margin: 0 },
    statLabel: { fontSize: '12px', color: '#64748b', fontWeight: '700', textTransform: 'uppercase' },
    statIconBox: { backgroundColor: '#fffbeb', padding: '12px', borderRadius: '12px' },
    searchBar: { flex: 1, backgroundColor: 'white', display: 'flex', alignItems: 'center', padding: '0 20px', borderRadius: '18px', gap: '15px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' },
    searchInput: { border: 'none', outline: 'none', fontSize: '15px', width: '100%', color: '#1e293b' },
    sectionTitle: { fontSize: '18px', color: '#334155', fontWeight: '700', marginBottom: '20px' },
    contentGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '25px' },
    jobCard: { backgroundColor: 'white', borderRadius: '20px', padding: '25px', boxShadow: '0 4px 20px rgba(0,0,0,0.04)', border: '1px solid #f1f5f9', cursor: 'pointer', transition: 'transform 0.2s' },
    iconCircle: { backgroundColor: '#eff6ff', padding: '10px', borderRadius: '12px' },
    cardHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' },
    sinRef: { fontSize: '12px', fontWeight: '800', color: '#0055a4', backgroundColor: '#e0efff', padding: '5px 12px', borderRadius: '20px' },
    jobTitle: { fontSize: '19px', fontWeight: '700', color: '#1e293b', marginBottom: '15px' },
    infoBox: { backgroundColor: '#f8fafc', padding: '15px', borderRadius: '15px', marginBottom: '20px' },
    infoRow: { display: 'flex', alignItems: 'center', marginBottom: '8px' },
    icon: { color: '#94a3b8', marginRight: '12px' },
    jobInfo: { fontSize: '14px', color: '#475569' },
    btnAction: { width: '100%', padding: '14px', backgroundColor: '#0055a4', color: 'white', border: 'none', borderRadius: '12px', fontWeight: '700', cursor: 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center' },
    emptyState: { gridColumn: '1 / -1', textAlign: 'center', padding: '60px', backgroundColor: 'white', borderRadius: '20px', color: '#94a3b8', border: '2px dashed #e2e8f0' },
    loader: { textAlign: 'center', gridColumn: '1 / -1', padding: '40px', color: '#0055a4', fontWeight: 'bold' }
};

export default ExpertDashboard;