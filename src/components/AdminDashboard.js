import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { 
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer 
} from 'recharts';
import { 
    FaUsers, FaExclamationTriangle, FaChartLine, FaHistory, 
    FaUserShield, FaTrash, FaFileAlt, FaPlus 
} from 'react-icons/fa';

const AdminDashboard = () => {
    const navigate = useNavigate();
    const [stats, setStats] = useState({ total_users: 0, active_sinistres: 0, resolution_rate: 0, avg_time: 0 });
    const [chartData, setChartData] = useState([]);
    const [recentUsers, setRecentUsers] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchAdminData = async () => {
            try {
                // Simulation d'appels API (À lier avec vos routes Laravel)
                const resStats = await api.get('/admin/stats-globales');
                const resChart = await api.get('/admin/stats-mensuelles');
                const resUsers = await api.get('/admin/recent-users');

                setStats(resStats.data);
                setChartData(resChart.data);
                setRecentUsers(resUsers.data);
            } catch (error) {
                console.error("Erreur Dashboard Admin:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchAdminData();
    }, []);

    if (loading) return <div style={loaderStyle}>Initialisation du Panel Administrateur...</div>;

    return (
        <div style={pageContainer}>
            <div style={mainContent}>
                
                {/* --- HEADER --- */}
                <header style={headerStyle}>
                    <div>
                        <h1 style={mainTitle}>Tableau de bord Administrateur</h1>
                        <p style={subTitle}>Supervision de la plateforme et gestion des comptes</p>
                    </div>
                    <div style={systemBadge}>Serveur: <span style={{color: '#10B981'}}>● Opérationnel</span></div>
                </header>

                {/* --- STATS CARDS (FIGMA STYLE) --- */}
                <div style={statsGrid}>
                    <StatCard label="Total Utilisateurs" value={stats.total_users} trend="+12%" icon={<FaUsers />} color="#0056A6" />
                    <StatCard label="Sinistres Ouverts" value={stats.active_sinistres} trend="Actifs" icon={<FaExclamationTriangle />} color="#F59E0B" />
                    <StatCard label="Taux de Résolution" value={`${stats.resolution_rate}%`} trend="+2.4%" icon={<FaChartLine />} color="#10B981" />
                    <StatCard label="Temps de Traitement" value={`${stats.avg_time}j`} trend="-1j" icon={<FaHistory />} color="#6366F1" />
                </div>

                <div style={twoColumnLayout}>
                    
                    {/* --- COLONNE GAUCHE : GRAPHIQUE --- */}
                    <div style={leftCol}>
                        <div style={whiteCard}>
                            <h3 style={cardTitle}>Évolution des Sinistres</h3>
                            <div style={{ height: 350, marginTop: '20px' }}>
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={chartData}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748B', fontSize: 12}} />
                                        <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748B', fontSize: 12}} />
                                        <Tooltip 
                                            cursor={{fill: '#F8FAFC'}} 
                                            contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)'}} 
                                        />
                                        <Bar dataKey="sinistres" fill="#0056A6" radius={[6, 6, 0, 0]} barSize={35} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    </div>

                    {/* --- COLONNE DROITE : ACTIONS & USERS --- */}
                    <div style={rightCol}>
                        
                        {/* Actions Rapides */}
                        <div style={actionCard}>
                            <h3 style={cardTitle}>Actions de Contrôle</h3>
                            <button style={btnPrimary} onClick={() => navigate('/admin/utilisateurs')}>
                                <FaUserShield /> Gérer les Utilisateurs
                            </button>
                            <button style={btnSuccess} onClick={() => navigate('/admin/utilisateurs')}>
                                <FaPlus /> Ajouter Employé / Expert
                            </button>
                            
                        </div>

                        {/* Nouveaux Utilisateurs */}
                        <div style={whiteCard}>
                            <h3 style={cardTitle}>Dernières Inscriptions</h3>
                            <div style={{marginTop: '15px'}}>
                                {recentUsers.map(user => (
                                    <div key={user.id} style={userItem}>
                                        <div style={avatar}>{user.name.charAt(0)}</div>
                                        <div style={userInfos}>
                                            <span style={userName}>{user.name}</span>
                                            <span style={userRole}>{user.role}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                    </div>
                </div>
            </div>
        </div>
    );
};

// --- SOUS-COMPOSANT CARTE STATS ---
const StatCard = ({ label, value, trend, icon, color }) => (
    <div style={cardStyle}>
        <div style={{display: 'flex', justifyContent: 'space-between'}}>
            <span style={cardLabel}>{label}</span>
            <div style={{color: color, fontSize: '20px'}}>{icon}</div>
        </div>
        <div style={cardValue}>{value}</div>
        <div style={{...cardTrend, color: trend.includes('-') ? '#EF4444' : '#10B981'}}>{trend}</div>
    </div>
);

// --- STYLES (LOGIQUE FIGMA) ---
const pageContainer = { backgroundColor: '#F8FAFC', minHeight: '100vh', padding: '30px' };
const mainContent = { maxWidth: '1400px', margin: '0 auto' };
const headerStyle = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '35px' };
const mainTitle = { fontSize: '26px', fontWeight: '800', color: '#1E293B', margin: 0 };
const subTitle = { color: '#64748B', fontSize: '14px', margin: '5px 0 0 0' };
const systemBadge = { backgroundColor: 'white', padding: '8px 15px', borderRadius: '20px', fontSize: '12px', fontWeight: '600', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' };

const statsGrid = { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px', marginBottom: '30px' };
const cardStyle = { backgroundColor: 'white', padding: '20px', borderRadius: '16px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' };
const cardLabel = { color: '#64748B', fontSize: '13px', fontWeight: '500' };
const cardValue = { fontSize: '28px', fontWeight: '800', color: '#1E293B', margin: '10px 0' };
const cardTrend = { fontSize: '12px', fontWeight: '700' };

const twoColumnLayout = { display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '25px' };
const leftCol = { display: 'flex', flexDirection: 'column' };
const rightCol = { display: 'flex', flexDirection: 'column', gap: '25px' };

const whiteCard = { backgroundColor: 'white', padding: '25px', borderRadius: '16px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' };
const actionCard = { backgroundColor: '#1E293B', padding: '25px', borderRadius: '16px', color: 'white' };
const cardTitle = { fontSize: '16px', fontWeight: '700', margin: 0 };

const btnPrimary = { width: '100%', padding: '12px', backgroundColor: '#0056A6', color: 'white', border: 'none', borderRadius: '10px', fontWeight: '600', marginTop: '20px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' };
const btnSuccess = { ...btnPrimary, backgroundColor: '#10B981', marginTop: '10px' };

const userItem = { display: 'flex', alignItems: 'center', gap: '12px', padding: '10px 0', borderBottom: '1px solid #F1F5F9' };
const avatar = { width: '35px', height: '35px', borderRadius: '50%', backgroundColor: '#F1F5F9', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', color: '#0056A6', fontSize: '12px' };
const userInfos = { display: 'flex', flexDirection: 'column' };
const userName = { fontSize: '14px', fontWeight: '700', color: '#1E293B' };
const userRole = { fontSize: '12px', color: '#64748B' };

const loaderStyle = { display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', color: '#0056A6', fontWeight: 'bold' };

export default AdminDashboard;