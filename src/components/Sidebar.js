import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { 
    FaThLarge, FaUserShield, FaFileInvoice, FaPlusCircle, 
    FaHistory, FaTasks, FaSignOutAlt, FaCog, FaUserCircle, FaUsers, FaCheckDouble 
} from 'react-icons/fa';

const Sidebar = () => {
    const navigate = useNavigate();
    
    // 1. Récupération sécurisée : on parse dans un try/catch pour éviter le crash sur JSON invalide
    const getUserData = () => {
        try {
            const data = localStorage.getItem('user');
            return data ? JSON.parse(data) : null;
        } catch (error) {
            console.error("Erreur de lecture du localStorage", error);
            return null;
        }
    };

    const user = getUserData();

    // 2. Normalisation du rôle avec sécurité "Optional Chaining"
    const roleKey = user?.role ? user.role.toLowerCase() : "client"; 
    const displayRole = roleKey.charAt(0).toUpperCase() + roleKey.slice(1);

    const handleLogout = () => {
        localStorage.clear(); // Nettoie tout d'un coup pour être sûr
        navigate('/login');
    };

    // 3. Configuration des menus
    const menuConfig = {
        "admin": [
            { path: "/admin/dashboard", label: "Tableau de bord", icon: <FaThLarge /> },
            { path: "/admin/utilisateurs", label: "Utilisateurs", icon: <FaUserShield /> },
            { path: "/admin/sinistres", label: "Tous les Sinistres", icon: <FaFileInvoice /> },
            { path: "/admin/parametres", label: "Paramètres", icon: <FaCog /> },
        ],
        "employe": [
            { path: "/employe/dashboard", label: "Tableau de bord", icon: <FaThLarge /> },
            { path: "/employe/sinistres-a-traiter", label: "Sinistres à traiter", icon: <FaTasks /> },
            { path: "/employe/gestion-clients", label: "Gestion Clients", icon: <FaUsers /> },
        ],
        "client": [
            { path: "/client/dashboard", label: "Tableau de bord", icon: <FaThLarge /> },
            { path: "/client/declarer-sinistre", label: "Déclarer un sinistre", icon: <FaPlusCircle /> },
            { path: "/client/mes-sinistres", label: "Mes sinistres", icon: <FaHistory /> },
            { path: "/client/mon-espace", label: "Paramètres", icon: <FaCog /> },
        ],
        "expert": [
            { path: "/expert/dashboard", label: "Mes Expertises", icon: <FaThLarge /> },
            { path: "/expert/missions-en-cours", label: "Missions en cours", icon: <FaTasks /> },
            { path: "/expert/archives", label: "Historique / Archives", icon: <FaCheckDouble /> }
        ]
    };

    // 4. Fallback : si le rôle n'existe pas dans la config, on donne le menu client par défaut
    const currentMenu = menuConfig[roleKey] || menuConfig["client"];

    return (
        <div style={styles.sidebarContainer}>
            <div style={styles.logoSection}>
               
                <h2 style={styles.logoText}>Mon Espace</h2>
            </div>

            <nav style={styles.navMenu}>
                {currentMenu.map((item, index) => (
                    <NavLink 
                        key={index}
                        to={item.path} 
                        style={({ isActive }) => isActive ? styles.activeLink : styles.linkStyle}
                    >
                        <span style={styles.iconWrapper}>{item.icon}</span>
                        {item.label}
                    </NavLink>
                ))}
            </nav>

            <div style={styles.footerSection}>
                <div style={styles.profileCard}>
                    <div style={{
                        ...styles.avatarStyle, 
                        backgroundColor: roleKey === 'admin' ? '#1e293b' : '#0056A6'
                    }}>
                        <FaUserCircle size={24} />
                    </div>
                    <div style={styles.profileInfo}>
                        {/* Utilisation du Optional Chaining ?. pour le nom */}
                        <span style={styles.userNameStyle}>{user?.name || "Invité"}</span>
                        <span style={styles.userRoleStyle}>{displayRole}</span>
                    </div>
                </div>
                
                <button onClick={handleLogout} style={styles.logoutBtn}>
                    <FaSignOutAlt style={{marginRight: '10px'}} />
                    Déconnexion
                </button>
            </div>
        </div>
    );
};

// Centralisation des styles pour plus de clarté
const styles = {
    sidebarContainer: { 
        width: '250px', height: '100vh', backgroundColor: '#FFFFFF', 
        borderRight: '1px solid #E2E8F0', display: 'flex', flexDirection: 'column', 
        position: 'fixed', left: 0, top: 0, zIndex: 100 
    },
    logoSection: { padding: '40px 25px', display: 'flex', alignItems: 'center', gap: '12px' },
    logoText: { color: '#1a50a5', fontSize: '20px', fontWeight: '800', margin: 0 },
    navMenu: { flex: 1, padding: '10px 20px', display: 'flex', flexDirection: 'column', gap: '6px' },
    linkStyle: { 
        display: 'flex', alignItems: 'center', padding: '14px 18px', textDecoration: 'none', 
        color: '#64748B', borderRadius: '12px', fontSize: '15px', fontWeight: '600', transition: '0.3s ease' 
    },
    activeLink: { 
        display: 'flex', alignItems: 'center', padding: '14px 18px', textDecoration: 'none',
        borderRadius: '12px', fontSize: '15px', fontWeight: '600',
        backgroundColor: '#0056A6', color: '#FFFFFF', boxShadow: '0 10px 15px -3px rgba(0, 86, 166, 0.2)' 
    },
    iconWrapper: { fontSize: '18px', marginRight: '15px', display: 'flex' },
    footerSection: { padding: '25px', borderTop: '1px solid #F1F5F9', backgroundColor: '#F8FAFC' },
    profileCard: { display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' },
    avatarStyle: { width: '42px', height: '42px', borderRadius: '12px', color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center' },
    profileInfo: { display: 'flex', flexDirection: 'column' },
    userNameStyle: { fontSize: '14px', fontWeight: '700', color: '#1E293B' },
    userRoleStyle: { fontSize: '12px', color: '#64748B', fontWeight: '500' },
    logoutBtn: { 
        width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', 
        padding: '12px', border: 'none', borderRadius: '12px', backgroundColor: '#FEE2E2', 
        color: '#EF4444', cursor: 'pointer', fontWeight: '700', transition: '0.2s'
    }
};

export default Sidebar;