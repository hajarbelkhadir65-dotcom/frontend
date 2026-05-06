import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import Sidebar from './Sidebar';
import { useNavigate } from 'react-router-dom';
import { 
    FaUserCheck, FaClock, FaCheckCircle, 
    FaExclamationTriangle, FaSearch, FaPlus 
} from 'react-icons/fa';

// --- SOUS-COMPOSANT STATISTIQUE ---
const StatCard = ({ icon, label, value, sub }) => (
    <div style={statCardStyle}>
        <div style={statIconWrapper}>{icon}</div>
        <div>
            <div style={statValue}>{value}</div>
            <div style={statLabel}>{label}</div>
            <div style={statSub}>{sub}</div>
        </div>
    </div>
);

const EmployeDashboard = () => {
    const navigate = useNavigate();

    // --- ÉTATS ---
    const [filesToVerify, setFilesToVerify] = useState([]);
    const [stats, setStats] = useState({
        sinistres_a_traiter: 0,
        clients_actifs: 0,
        traites_aujourdhui: 0,
        temps_moyen: '6j'
    });
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [filterStatus, setFilterStatus] = useState("Tous");

    // --- RÉCUPÉRATION DES DONNÉES ---
    const fetchData = async () => {
        try {
            setLoading(true);
            const [statsRes, listRes] = await Promise.all([
                api.get('/employe/stats'),
                api.get('/employe/sinistres-a-assigner') 
            ]);
            
            setStats(statsRes.data);
            setFilesToVerify(listRes.data);
        } catch (error) {
            console.error("Erreur API:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    // --- LOGIQUE DE FILTRAGE ---
    const filteredFiles = filesToVerify.filter(file => {
        const name = file.client?.name || "";
        const matchesSearch = name.toLowerCase().includes(searchTerm.toLowerCase());
        const statusDb = file.statut?.toLowerCase() || "";

        if (filterStatus === "Tous") return matchesSearch;
        
        const statusMap = {
            "En attente": ["en attente", "en_attente", "pending"],
            "En cours": ["en cours", "en_cours"],
            "Approuvé": ["valide", "approuvé", "validé"],
            "Rejeté": ["rejete", "rejeté"],
            "Terminé": ["termine", "terminé", "cloturé", "clôturé"]
        };

        return matchesSearch && statusMap[filterStatus]?.includes(statusDb);
    });

    if (loading) return <div style={loadingOverlay}>Chargement de l'espace employé...</div>;

    return (
        <div style={pageContainer}>
            <Sidebar role="employe" />
            
            <main style={mainContent}>
                <header style={headerSection}>
                    <div>
                        <h1 style={mainTitle}>Espace Employé</h1>
                        <p style={subTitle}>Gérez les sinistres et suivez les dossiers clients</p>
                    </div>
                    <button style={btnNewAction} onClick={fetchData}><FaPlus /> Actualiser</button>
                </header>

                <div style={statsGrid}>
                    <StatCard icon={<FaExclamationTriangle color="#0056A6"/>} label="Sinistres à traiter" value={stats.sinistres_a_traiter} sub="Action requise" />
                    <StatCard icon={<FaUserCheck color="#0056A6"/>} label="Clients actifs" value={stats.clients_actifs} sub="Dossiers ouverts" />
                    <StatCard icon={<FaCheckCircle color="#10B981"/>} label="Traités aujourd'hui" value={stats.traites_aujourdhui} sub="Finalisés" />
                    <StatCard icon={<FaClock color="#F59E0B"/>} label="Temps moyen" value={stats.temps_moyen} sub="Traitement" />
                </div>

                <div style={sectionContainer}>
                    <div style={listHeader}>
                        <h3 style={sectionTitle}>Derniers dossiers reçus</h3>
                        <div style={controlsGroup}>
                            <div style={searchBox}>
                                <FaSearch style={{color: '#94A3B8'}} />
                                <input 
                                    type="text" 
                                    placeholder="Rechercher client..." 
                                    style={searchInput}
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </div>
                            <div style={selectWrapper}>
                                <select 
                                    style={filterSelect} 
                                    value={filterStatus}
                                    onChange={(e) => setFilterStatus(e.target.value)}
                                >
                                    <option value="Tous">Tous les statuts</option>
                                    <option value="En attente">En attente </option>
                                    <option value="En cours">En cours</option>
                                    <option value="Approuvé">Valide</option>
                                    <option value="Rejeté">Rejeté</option>
                                    <option value="Terminé">Terminé / Clôturé</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    <div style={docGrid}>
                        {filteredFiles.length === 0 ? (
                            <div style={emptyState}>Aucun dossier trouvé pour ce filtre.</div>
                        ) : (
                            filteredFiles.map(file => (
                                <div key={file.id} style={docCard}>
                                    <div style={cardHeader}>
                                        <span style={idBadge}>#SIN-{file.id}</span>
                                        <span style={statusBadgeStyle(file.statut)}>{file.statut}</span>
                                    </div>
                                    <div style={cardBody}>
                                        <h4 style={clientName}>{file.client?.name || "Client inconnu"}</h4>
                                        <p style={incidentType}>{file.type_accident || "Accident automobile"}</p>
                                        <p style={dateText}>Ville: {file.ville || 'Safi'} | Le : {new Date(file.created_at).toLocaleDateString()}</p>
                                    </div>
                                    <div style={actionGroup}>
                                        <button style={btnDetails} onClick={() => navigate(`/employe/sinistre/${file.id}`)}>
                                            {file.statut?.toLowerCase() === 'termine' ? 'Voir le dossier' : 'Traiter le dossier'}
                                        </button>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
};

// --- STYLES ---

const statusBadgeStyle = (statut) => {
    const s = statut?.toLowerCase();
    let bg = '#F1F5F9';
    let color = '#64748B';

    if (s === 'en attente' || s === 'en_attente' || s === 'pending') { 
        bg = '#FEF3C7';
        color = '#92400E'; 
    }
    else if (s === 'valide' || s === 'approuvé' || s === 'validé') { bg = '#DCFCE7'; color = '#166534'; }
    else if (s === 'en cours' || s === 'en_cours') { bg = '#DBEAFE'; color = '#1E40AF'; }
    else if (s === 'rejete' || s === 'rejeté') { bg = '#FEE2E2'; color = '#991B1B'; }
    else if (s === 'termine' || s === 'terminé' || s === 'cloturé') { bg = '#E2E8F0'; color = '#475569'; }

    return {
        marginLeft: 'auto',
        backgroundColor: bg,
        color: color,
        padding: '6px 14px',
        borderRadius: '8px',
        fontSize: '12px',
        fontWeight: '700',
        textTransform: 'uppercase'
    };
};

const pageContainer = { display: 'flex', backgroundColor: '#F8FAFC', minHeight: '100vh' };
const mainContent = { flex: 1, marginLeft: '280px', padding: '40px' };
const loadingOverlay = { display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', color: '#64748B' };
const headerSection = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' };
const mainTitle = { fontSize: '26px', fontWeight: '800', color: '#1E293B', margin: 0 };
const subTitle = { color: '#64748B', fontSize: '14px' };
const btnNewAction = { backgroundColor: '#0056A6', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '10px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' };
const statsGrid = { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px', marginBottom: '40px' };
const statCardStyle = { backgroundColor: 'white', padding: '20px', borderRadius: '16px', display: 'flex', gap: '15px', border: '1px solid #F1F5F9', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' };
const statIconWrapper = { width: '45px', height: '45px', borderRadius: '12px', backgroundColor: '#F1F5F9', display: 'flex', alignItems: 'center', justifyContent: 'center' };
const statValue = { fontSize: '22px', fontWeight: '800', color: '#1E293B' };
const statLabel = { fontSize: '13px', fontWeight: '600', color: '#64748B' };
const statSub = { fontSize: '11px', color: '#94A3B8' };
const sectionContainer = { marginTop: '20px' };
const listHeader = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' };
const sectionTitle = { fontSize: '20px', fontWeight: '800', color: '#1E293B' };
const controlsGroup = { display: 'flex', gap: '15px' };
const searchBox = { display: 'flex', alignItems: 'center', gap: '10px', backgroundColor: 'white', padding: '8px 15px', borderRadius: '10px', border: '1px solid #E2E8F0', width: '250px' };
const searchInput = { border: 'none', outline: 'none', fontSize: '14px', width: '100%' };
const selectWrapper = { border: '1px solid #E2E8F0', borderRadius: '10px', backgroundColor: 'white', padding: '0 5px' };
const filterSelect = { border: 'none', outline: 'none', padding: '10px', fontWeight: '600', color: '#1E293B', cursor: 'pointer' };
const docGrid = { display: 'flex', flexDirection: 'column', gap: '15px' };
const docCard = { backgroundColor: 'white', padding: '20px', borderRadius: '16px', border: '1px solid #F1F5F9' };
const cardHeader = { display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '15px' };
const idBadge = { fontWeight: '800', color: '#1E293B', fontSize: '15px' };
const cardBody = { marginBottom: '15px' };
const clientName = { margin: '0 0 5px 0', fontSize: '17px', fontWeight: '700', color: '#1E293B' };
const incidentType = { margin: '0', color: '#64748B', fontSize: '14px' };
const dateText = { margin: '5px 0 0 0', color: '#94A3B8', fontSize: '12px' };
const actionGroup = { display: 'flex', justifyContent: 'flex-end', gap: '12px', borderTop: '1px solid #F8FAFC', paddingTop: '15px' };
const btnDetails = { padding: '9px 18px', borderRadius: '8px', border: 'none', backgroundColor: '#0056A6', color: 'white', fontWeight: '700', cursor: 'pointer', fontSize: '13px' };
const emptyState = { padding: '60px', textAlign: 'center', color: '#94A3B8', backgroundColor: 'white', borderRadius: '16px', border: '1px dashed #E2E8F0' };

export default EmployeDashboard;