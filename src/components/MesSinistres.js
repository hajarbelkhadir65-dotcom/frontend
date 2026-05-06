import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import Sidebar from './Sidebar';
import { 
    FaSearch, FaFilter, FaInfoCircle, FaCalendarAlt, 
    FaMapMarkerAlt 
} from 'react-icons/fa';

const MesSinistres = () => {
    const navigate = useNavigate();
    const [sinistres, setSinistres] = useState([]);
    const [stats, setStats] = useState({ total: 0, en_cours: 0, en_attente: 0, approuves: 0, clotures: 0 });
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("Tous les statuts");
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const token = localStorage.getItem('token');
            // Assurez-vous que cette route retourne les stats filtrées par 'valide', 'en attente', etc.
            const response = await api.get('/dashboard-stats', {
                headers: { Authorization: `Bearer ${token}` }
            });
            
            setStats(response.data.stats);
            setSinistres(response.data.recents); 
            setLoading(false);
        } catch (error) {
            console.error("Erreur de récupération:", error);
            setLoading(false);
        }
    };

    // --- LOGIQUE DE FILTRAGE CORRIGÉE ---
   const filteredSinistres = sinistres.filter(s => {
    // 1. Normalisation des données
    const currentStatut = s.statut ? s.statut.toLowerCase() : "";
    const selectedFilter = statusFilter.toLowerCase();

    // 2. Logique de correspondance (Mapping)
    const matchesStatus =
        statusFilter === "Tous les statuts" ||
        // mapping UI -> DB (tous les statuts en minuscule dans la DB)
        (selectedFilter === "en cours" && currentStatut === "en_cours") ||
        (selectedFilter === "en attente" && currentStatut === "en_attente") ||
        (selectedFilter === "approuvé" && currentStatut === "valide") ||
        (selectedFilter === "validé" && currentStatut === "valide") ||
        (selectedFilter === "rejete" && currentStatut === "rejete") ||
        (selectedFilter === "rejeté" && currentStatut === "rejete") ||
        (selectedFilter === "clôturé" && currentStatut === "termine") ||
        (selectedFilter === "clôturé" && currentStatut === "termine") ||
        (selectedFilter === "terminé" && currentStatut === "termine") ||
        (selectedFilter === "termine" && currentStatut === "termine") ||
        (selectedFilter === currentStatut);


    return matchesStatus;
});
    // --- STYLES DES BADGES DYNAMIQUES ---
    const getStatusStyle = (statut) => {
        const s = statut ? statut.toLowerCase() : "";
        switch (s) {
            case 'en cours': 
                return { bg: '#FEF9C3', color: '#854D0E' };
            case 'approuvé':
            case 'valide': 
                return { bg: '#DCFCE7', color: '#166534' };
            case 'en attente': 
                return { bg: '#FFEDD5', color: '#9A3412' };
            case 'rejeté':
            case 'rejete':
                return { bg: '#FEE2E2', color: '#991B1B' };
            case 'termine':
            case 'clôturé':
                return { bg: '#F1F5F9', color: '#475569' };
            default: 
                return { bg: '#F1F5F9', color: '#475569' };
        }
    };

    return (
        <div style={{ display: 'flex', backgroundColor: '#F5F5F5', minHeight: '100vh' }}>
            <Sidebar />
            
            <main style={mainContent}>
                <header style={headerSection}>
                    <h1 style={titleStyle}>Mes sinistres</h1>
                    <p style={subtitleStyle}>Consultez et suivez l'évolution de vos déclarations</p>
                </header>

                {/* GRILLE DES STATS CORRIGÉE */}
                <div style={statsGrid}>
                    <StatCard label="Total" value={stats.total} color="#1E293B" />
                    <StatCard label="En cours" value={stats.en_cours} color="#EAB308" bg="#FEF9C3" />
                    <StatCard label="En attente" value={stats.en_attente} color="#F97316" bg="#FFEDD5" />
                    <StatCard label="Approuvés" value={stats.approuves} color="#22C55E" bg="#DCFCE7" />
                    <StatCard label="Clôturés" value={stats.clotures} color="#64748B" bg="#F1F5F9" />
                </div>

                <div style={filterBar}>
                    <div style={searchWrapper}>
                        <FaSearch style={searchIcon} />
                        <input 
                            type="text" 
                            placeholder="Rechercher par numéro ou type..." 
                            style={searchInput}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <div style={filterActions}>
                        <FaFilter style={{color: '#94A3B8'}} />
                        <select 
                            style={statusSelect} 
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                        >
                            <option value="Tous les statuts">Tous les statuts</option>
                            <option value="en cours">En cours</option>
                            <option value="en attente">En attente</option>
                            <option value="approuvé">Approuvé</option>
                            <option value="clôturé">Clôturé</option>
                            <option value="rejeté">Rejeté</option>
                        </select>
                    </div>
                </div>

                <div style={listContainer}>
                    {loading ? (
                        <p>Chargement des dossiers...</p>
                    ) : filteredSinistres.length > 0 ? (
                        filteredSinistres.map((sinistre) => (
                            <div 
                                key={sinistre.id} 
                                style={sinistreCard} 
                                onClick={() => navigate(`/client/details-sinistre/${sinistre.id}`)}
                            >
                                <div style={cardHeader}>
                                    <div style={iconBox}><FaInfoCircle color="#0056A6" /></div>
                                    <div style={cardInfo}>
                                        <h3 style={sinistreType}>{sinistre.type_accident}</h3>
                                        <span style={sinistreRef}>SIN-{new Date(sinistre.created_at).getFullYear()}-{sinistre.id}</span>
                                    </div>
                                    <span style={{
                                        ...statusBadge, 
                                        backgroundColor: getStatusStyle(sinistre.statut).bg,
                                        color: getStatusStyle(sinistre.statut).color
                                    }}>
                                        {sinistre.statut}
                                    </span>
                                </div>
                                
                                <p style={cardDesc}>
                                    {sinistre.description ? 
                                        (sinistre.description.length > 120 ? `${sinistre.description.substring(0, 120)}...` : sinistre.description) 
                                        : "Aucune description fournie."}
                                </p>
                                
                                <div style={cardFooter}>
                                    <span style={footerItem}><FaCalendarAlt /> Déclaré le {new Date(sinistre.created_at).toLocaleDateString()}</span>
                                    <span style={footerItem}><FaMapMarkerAlt /> {sinistre.ville || "Ville non précisée"}</span>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div style={{ textAlign: 'center', padding: '40px', color: '#64748B' }}>
                            Aucun sinistre trouvé pour ce filtre.
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
};

// --- COMPOSANT STATCARD ---
const StatCard = ({ label, value, color, bg = "#FFF" }) => (
    <div style={{ ...statCardStyle, borderBottom: `4px solid ${color}` }}>
        <span style={{ fontSize: '24px', fontWeight: '800', color: color }}>{value || 0}</span>
        <span style={{ fontSize: '12px', color: '#64748B', fontWeight: '700', textTransform: 'uppercase', marginTop: '5px' }}>{label}</span>
    </div>
);

// --- STYLES (Inchangés mais conservés pour le composant complet) ---
const mainContent = { marginLeft: '280px', flex: 1, padding: '40px' };
const headerSection = { marginBottom: '30px' };
const titleStyle = { fontSize: '28px', fontWeight: '800', color: '#1E293B', margin: 0 };
const subtitleStyle = { color: '#64748B', marginTop: '5px' };
const statsGrid = { display: 'flex', gap: '15px', marginBottom: '35px' };
const statCardStyle = { flex: 1, backgroundColor: 'white', padding: '20px', borderRadius: '15px', display: 'flex', flexDirection: 'column', alignItems: 'center', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' };
const filterBar = { display: 'flex', gap: '15px', marginBottom: '25px' };
const searchWrapper = { flex: 1, position: 'relative', display: 'flex', alignItems: 'center' };
const searchIcon = { position: 'absolute', left: '15px', color: '#94A3B8' };
const searchInput = { width: '100%', padding: '12px 12px 12px 45px', borderRadius: '12px', border: '1px solid #E2E8F0', outline: 'none', fontSize: '15px' };
const filterActions = { display: 'flex', alignItems: 'center', gap: '10px', backgroundColor: 'white', padding: '0 15px', borderRadius: '12px', border: '1px solid #E2E8F0' };
const statusSelect = { border: 'none', outline: 'none', fontWeight: '600', color: '#1E293B', cursor: 'pointer', padding: '10px 0' };
const listContainer = { display: 'flex', flexDirection: 'column', gap: '15px' };
const sinistreCard = { backgroundColor: 'white', padding: '22px', borderRadius: '16px', boxShadow: '0 2px 4px rgba(0,0,0,0.02)', transition: '0.2s', cursor: 'pointer', border: '1px solid #F1F5F9' };
const cardHeader = { display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '12px' };
const iconBox = { width: '40px', height: '40px', backgroundColor: '#F1F5F9', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center' };
const cardInfo = { flex: 1 };
const sinistreType = { margin: 0, fontSize: '17px', fontWeight: '700', color: '#1E293B' };
const sinistreRef = { fontSize: '13px', color: '#94A3B8' };
const statusBadge = { padding: '6px 14px', borderRadius: '20px', fontSize: '12px', fontWeight: '700', textTransform: 'capitalize' };
const cardDesc = { color: '#64748B', fontSize: '14px', margin: '0 0 18px 0', lineHeight: '1.6' };
const cardFooter = { display: 'flex', gap: '25px', borderTop: '1px solid #F8FAFC', paddingTop: '15px' };
const footerItem = { display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#94A3B8' };

export default MesSinistres;