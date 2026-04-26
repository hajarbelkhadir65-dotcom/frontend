import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import Sidebar from './Sidebar';
import { FaUserCircle, FaEnvelope, FaPhone, FaHistory, FaSearch, FaUserTag, FaIdCard } from 'react-icons/fa';
import { Link } from 'react-router-dom';

const GestionClients = () => {
    const [clients, setClients] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchClients = async () => {
            try {
                const res = await api.get('employe/clients');
                setClients(res.data);
                setLoading(false);
            } catch (err) {
                console.error("Erreur chargement clients:", err);
                setLoading(false);
            }
        };
        fetchClients();
    }, []);

    // Mise à jour du filtre pour inclure 'telephone'
    const filteredClients = clients.filter(client => 
        (client.name?.toLowerCase() || "").includes(searchTerm.toLowerCase()) ||
        (client.email?.toLowerCase() || "").includes(searchTerm.toLowerCase()) ||
        (client.num_police?.toLowerCase() || "").includes(searchTerm.toLowerCase()) ||
        (client.telephone || client.phone || "").includes(searchTerm)
    );

    if (loading) return <div style={loader}>Chargement de la base client...</div>;

    return (
        <div style={pageContainer}>
            <Sidebar role="employe" />
            
            <main style={mainContent}>
                <header style={header}>
                    <div>
                        <h2 style={title}>👥 Gestion des Clients</h2>
                        <p style={subtitle}>Consultez et gérez la base des assurés</p>
                    </div>
                    
                    <div style={searchBar}>
                        <FaSearch color="#64748B" />
                        <input 
                            type="text" 
                            placeholder="Rechercher un nom, police ou tel..." 
                            style={searchInput}
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </header>

                <div style={tableContainer}>
                    <table style={table}>
                        <thead>
                            <tr>
                                <th style={th}>Client</th>
                                <th style={th}>N° Police</th>
                                <th style={th}>Contact</th>
                                <th style={th}>Statut Compte</th>
                                <th style={th}>Sinistres</th>
                                <th style={th}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredClients.map((client) => (
                                <tr key={client.id} style={tr}>
                                    <td style={td}>
                                        <div style={userCell}>
                                            <FaUserCircle size={32} color="#CBD5E1" />
                                            <div>
                                                <div style={{fontWeight: 'bold'}}>{client.name}</div>
                                                <div style={{fontSize: '12px', color: '#64748B'}}>ID: #CLT-{client.id}</div>
                                            </div>
                                        </div>
                                    </td>

                                    <td style={td}>
                                        <div style={policeNumber}>
                                            <FaIdCard size={14} color="#0056A6" />
                                            {client.num_police || 'Non assigné'}
                                        </div>
                                    </td>

                                    <td style={td}>
                                        <div style={contactInfo}><FaEnvelope size={12}/> {client.email}</div>
                                        {/* CORRECTION ICI : On vérifie les deux noms possibles */}
                                        <div style={contactInfo}>
                                            <FaPhone size={12}/> {client.telephone || client.phone || 'Non renseigné'}
                                        </div>
                                    </td>
                                    
                                    <td style={td}>
                                        <span style={roleBadge}><FaUserTag /> Assuré</span>
                                    </td>
                                    <td style={td}>
                                        <div style={sinistreCount}>
                                            <strong>{client.sinistres_count || 0}</strong> dossiers
                                        </div>
                                    </td>
                                    <td style={td}>
                                        <Link to={`/employe/client-historique/${client.id}`} style={{ textDecoration: 'none' }}>
                                            <div style={btnHistory}>
                                                <FaHistory /> Historique
                                            </div>
                                        </Link>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </main>
        </div>
    );
};

// ... (Garder le reste de tes styles inchangés)
const policeNumber = { display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: '#F1F5F9', padding: '6px 10px', borderRadius: '8px', fontSize: '13px', fontWeight: '700', color: '#334155', width: 'fit-content', border: '1px solid #E2E8F0', fontFamily: 'monospace' };
const pageContainer = { 
    display: 'flex', 
    backgroundColor: '#F8FAFC', 
    minHeight: '100vh',
    width: '100%' 
};

const mainContent = { 
    flex: 1, 
  marginLeft: '240px', // Correspond à la largeur de ta Sidebar
    padding: '40px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center', // Centre tout le contenu horizontalement
    minWidth: 0 // Évite que le contenu ne pousse les bords
};
const header = { 
    width: '100%', 
    maxWidth: '1200px', // Limite la largeur pour que ce soit beau sur grand écran
    display: 'flex', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    marginBottom: '30px' 
};

const tableContainer = { 
    width: '100%', 
    maxWidth: '1200px', 
    backgroundColor: 'white', 
    borderRadius: '12px', 
    border: '1px solid #E2E8F0', 
    boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)',
    overflowX: 'auto' // Ajoute un scroll interne SEULEMENT si l'écran est trop petit
};
const title = { fontSize: '24px', fontWeight: '800', color: '#1E293B', margin: 0 };
const subtitle = { color: '#64748B', fontSize: '14px', marginTop: '5px' };
const searchBar = { display: 'flex', alignItems: 'center', gap: '10px', backgroundColor: 'white', padding: '10px 15px', borderRadius: '10px', border: '1px solid #E2E8F0', width: '320px' };
const searchInput = { border: 'none', outline: 'none', fontSize: '14px', width: '100%' };


const table = { 
    width: '100%', 
    borderCollapse: 'collapse',
    minWidth: '900px' // Empêche le tableau de devenir trop petit et de s'écraser
};

const th = { 
    padding: '15px 20px', 
    backgroundColor: '#F8FAFC', 
    color: '#475569', 
    textAlign: 'left',
    fontSize: '13px',
    whiteSpace: 'nowrap' // Empêche les titres de revenir à la ligne
};

// Style spécifique pour les cellules pour gérer le texte long
const td = { 
    padding: '15px 10px', 
    borderBottom: '1px solid #F1F5F9', 
    fontSize: '14px', 
    verticalAlign: 'middle',
    wordWrap: 'break-word' // Empêche le texte de pousser les bords du tableau
};
const tr = { transition: 'background 0.2s' };
const userCell = { display: 'flex', alignItems: 'center', gap: '12px' };
const contactInfo = { display: 'flex', alignItems: 'center', gap: '8px', color: '#475569', marginBottom: '4px' };
const roleBadge = { display: 'flex', alignItems: 'center', gap: '5px', backgroundColor: '#E0F2FE', color: '#0369A1', padding: '4px 10px', borderRadius: '6px', fontSize: '12px', fontWeight: 'bold', width: 'fit-content' };
const sinistreCount = { color: '#1E293B' };
const btnHistory = { display: 'inline-flex', alignItems: 'center', gap: '8px', backgroundColor: '#F1F5F9', border: 'none', padding: '8px 12px', borderRadius: '6px', color: '#475569', cursor: 'pointer', fontWeight: '600', transition: '0.2s' };
const loader = { display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', color: '#64748B' };

export default GestionClients;