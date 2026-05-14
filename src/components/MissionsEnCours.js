import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
    FaSearch, FaEdit, FaCar, FaHashtag, 
    FaClock, FaExclamationTriangle, FaSpinner, FaTasks 
} from 'react-icons/fa';

// Remplacez par l'URL de votre backend Laravel
const API_BASE_URL = 'http://localhost:8000'; 

const MissionsEnCours = () => {
    const [missions, setMissions] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchMissions = async () => {
            try {
                setLoading(true);
                setError(null);

                // Récupération du token (à adapter selon votre système de login)
                const token = localStorage.getItem('token'); 

                const response = await fetch(`${API_BASE_URL}/api/expert/missions-en-cours`, {
                    method: 'GET',
                    headers: {
                        'Accept': 'application/json',
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}` 
                    }
                });

                if (!response.ok) {
                    if (response.status === 401) throw new Error("Session expirée. Veuillez vous reconnecter.");
                    throw new Error(`Erreur serveur : ${response.status}`);
                }

                const json = await response.json();
                
                // On s'assure que data.data existe et est un tableau
                if (json.success && Array.isArray(json.data)) {
                    setMissions(json.data);
                } else {
                    setMissions([]);
                }
            } catch (err) {
                console.error("Erreur de chargement:", err);
                setError(err.message || "Impossible de charger les missions.");
            } finally {
                setLoading(false);
            }
        };

        fetchMissions();
    }, []);

    // Filtrage dynamique
    const filteredMissions = missions.filter(m => {
        const term = searchTerm.toLowerCase();
        return (
            m.client?.name?.toLowerCase().includes(term) ||
            m.numero_sinistre?.toLowerCase().includes(term) ||
            m.vehicule?.toLowerCase().includes(term) ||
            m.id?.toString().includes(term)
        );
    });

    if (loading) {
        return (
            <div style={loadingOverlay}>
                <FaSpinner className="animate-spin" size={30} />
                <span style={{ marginLeft: '10px' }}>Chargement des missions...</span>
            </div>
        );
    }

    return (
        <div style={pageContainer}>
            <div style={mainContent}>
                {/* Header Section */}
                <div style={headerSection}>
                    <div>
                        <h1 style={mainTitle}>Missions en cours</h1>
                        <p style={subTitle}>Gérez vos expertises actives et dossiers à compléter.</p>
                    </div>
                    <div style={searchBox}>
                        <FaSearch color="#94A3B8" size={16} />
                        <input 
                            style={searchInput}
                            placeholder="Rechercher un dossier..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>

                {/* Affichage de l'erreur si elle existe */}
                {error && (
                    <div style={errorBanner}>
                        <FaExclamationTriangle style={{ marginRight: '10px' }} /> {error}
                    </div>
                )}

                {/* List Section */}
                <div style={sectionContainer}>
                    <div style={docGrid}>
                        {filteredMissions.length > 0 ? (
                            filteredMissions.map((mission) => (
                                <div key={mission.id} style={docCard}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                        <div>
                                            <div style={cardHeader}>
                                                <div style={statIconWrapper}>
                                                    <FaTasks color="#0056A6" />
                                                </div>
                                                <span style={idBadge}>Dossier #{mission.numero_sinistre || mission.id}</span>
                                            </div>
                                            
                                            <div style={cardBody}>
                                                <h3 style={clientName}>{mission.client?.nom || mission.client?.name || 'Client non spécifié'}</h3>
                                                
                                                <p style={dateText}>
                                                    <FaHashtag size={10} /> N°Police : {mission.client?.num_police || '—'}
                                                </p>
                                            </div>
                                        </div>

                                        <div style={{ textAlign: 'right' }}>
                                            <div style={{ ...statLabel, color: '#0056A6', marginBottom: '5px' }}>
                                                {mission.statut || 'Statut non renseigné'}
                                            </div>
                                            <p style={dateText}>
                                                Créé le : {mission.created_at ? new Date(mission.created_at).toLocaleDateString('fr-FR') : '—'}
                                            </p>
                                        </div>
                                    </div>

                                    <div style={actionGroup}>
                                        <button 
                                            style={btnDetails}
                                            onClick={() => navigate(`/expert/modifier-rapport/${mission.id}`)}
                                        >
                                            <FaEdit style={{ marginRight: '8px' }} /> Rédiger le rapport
                                        </button>
                                    </div>
                                </div>
                            ))
                        ) : (
                            !error && (
                                <div style={emptyState}>
                                    <p>Aucune mission trouvée pour cette recherche.</p>
                                </div>
                            )
                        )}
                    </div>
                </div>

                <div style={{ marginTop: '30px', display: 'flex', alignItems: 'center', gap: '10px', ...subTitle }}>
                    <FaClock size={14} />
                    Dernière mise à jour : {new Date().toLocaleTimeString()}
                </div>
            </div>
        </div>
    );
};

// --- STYLES ---
const pageContainer = { display: 'flex', backgroundColor: '#F8FAFC', minHeight: '100vh' };
const mainContent = { flex: 1, padding: '40px' };
const loadingOverlay = { display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh', color: '#64748B' };
const headerSection = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' };
const mainTitle = { fontSize: '26px', fontWeight: '800', color: '#1E293B', margin: 0 };
const subTitle = { color: '#64748B', fontSize: '14px' };
const sectionContainer = { marginTop: '20px' };
const statIconWrapper = { width: '40px', height: '40px', borderRadius: '10px', backgroundColor: '#F1F5F9', display: 'flex', alignItems: 'center', justifyContent: 'center' };
const searchBox = { display: 'flex', alignItems: 'center', gap: '10px', backgroundColor: 'white', padding: '8px 15px', borderRadius: '10px', border: '1px solid #E2E8F0', width: '300px' };
const searchInput = { border: 'none', outline: 'none', fontSize: '14px', width: '100%' };
const docGrid = { display: 'flex', flexDirection: 'column', gap: '15px' };
const docCard = { backgroundColor: 'white', padding: '20px', borderRadius: '16px', border: '1px solid #F1F5F9', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' };
const cardHeader = { display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '15px' };
const idBadge = { fontWeight: '800', color: '#1E293B', fontSize: '15px' };
const cardBody = { marginBottom: '15px' };
const clientName = { margin: '0 0 5px 0', fontSize: '17px', fontWeight: '700', color: '#1E293B' };
const incidentType = { display: 'flex', alignItems: 'center', margin: '0', color: '#64748B', fontSize: '14px' };
const dateText = { margin: '5px 0 0 0', color: '#94A3B8', fontSize: '12px' };
const actionGroup = { display: 'flex', justifyContent: 'flex-end', gap: '12px', borderTop: '1px solid #F8FAFC', paddingTop: '15px' };
const btnDetails = { padding: '10px 20px', borderRadius: '10px', border: 'none', backgroundColor: '#0056A6', color: 'white', fontWeight: '700', cursor: 'pointer', fontSize: '13px', display: 'flex', alignItems: 'center' };
const emptyState = { padding: '60px', textAlign: 'center', color: '#94A3B8', backgroundColor: 'white', borderRadius: '16px', border: '1px dashed #E2E8F0' };
const statLabel = { fontSize: '13px', fontWeight: '600', color: '#64748B' };
const errorBanner = { 
    display: 'flex', 
    alignItems: 'center', 
    padding: '15px', 
    borderRadius: '12px', 
    border: '1px solid #FCA5A5', 
    backgroundColor: '#FEF2F2', 
    color: '#B91C1C', 
    marginBottom: '20px' 
};

export default MissionsEnCours;