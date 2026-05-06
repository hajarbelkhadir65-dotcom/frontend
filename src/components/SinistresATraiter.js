import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import Sidebar from './Sidebar';
import { FaSearch, FaFilter, FaSyncAlt, FaChevronRight, FaCircle, FaCarCrash } from 'react-icons/fa';

const SinistresATraiter = () => {
    const [sinistres, setSinistres] = useState([]);
    const [filterStatut, setFilterStatut] = useState('tous');
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            const res = await api.get('employe/sinistres-a-assigner');
            setSinistres(res.data);
            setLoading(false);
        } catch (err) {
            console.error(err);
            setLoading(false);
        }
    };

    const handleQuickUpdate = async (id, newStatus) => {
        try {
            await api.put(`employe/sinistre/${id}/statut`, { statut: newStatus });
            setSinistres(sinistres.map(s => s.id === id ? { ...s, statut: newStatus } : s));
        } catch (err) {
            alert("Erreur de mise à jour");
        }
    };

    // --- LOGIQUE DE FILTRAGE MISE À JOUR ---
    const filtered = sinistres.filter(s => {
        const statusDb = s.statut?.toLowerCase() || "";
        const clientName = s.client?.name?.toLowerCase() || "";
        const reference = `sin-${s.id}`.toLowerCase();
        
        // 1. Filtrage par statut
        let matchStatut = filterStatut === 'tous';
        if (filterStatut === 'en attente') {
            matchStatut = (statusDb === 'en attente' || statusDb === 'en_attente');
        } else if (filterStatut === 'termine') {
            matchStatut = (statusDb === 'termine' || statusDb === 'terminé');
        } else if (filterStatut !== 'tous') {
            matchStatut = statusDb === filterStatut;
        }

        // 2. Filtrage par recherche
        const matchSearch = clientName.includes(searchTerm.toLowerCase()) || 
                          reference.includes(searchTerm.toLowerCase());

        return matchStatut && matchSearch;
    });

    if (loading) return <div style={loaderStyle}>Chargement de la console...</div>;

    return (
        <div style={layout}>
            <Sidebar role="employe" />
            
            <main style={mainContent}>
                <div style={headerContainer}>
                    <div>
                        <h1 style={mainTitle}>Gestion des Sinistres</h1>
                        <p style={subTitle}>{filtered.length} dossiers trouvés</p>
                    </div>
                    <button onClick={fetchData} style={refreshBtn}><FaSyncAlt /> Actualiser</button>
                </div>

                {/* --- TOOLBAR (Recherche & Filtres) --- */}
                <div style={toolbar}>
                    <div style={searchBox}>
                        <FaSearch color="#94A3B8" />
                        <input 
                            style={inputBase} 
                            placeholder="Rechercher un client ou N° SIN..." 
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <div style={filterBox}>
                        <FaFilter color="#94A3B8" />
                        <select 
                            style={selectBase} 
                            value={filterStatut} 
                            onChange={(e) => setFilterStatut(e.target.value)}
                        >
                            <option value="tous">Tous les statuts</option>
                            <option value="en attente">En attente</option>
                            <option value="en cours">En cours</option>
                            <option value="valide">Validés</option>
                            <option value="rejete">Rejetés</option>
                            <option value="termine">Terminés / Clôturés</option>
                        </select>
                    </div>
                </div>

                {/* --- TABLEAU --- */}
                <div style={tableCard}>
                    <table style={fullTable}>
                        <thead>
                            <tr style={theadRow}>
                                <th style={thStyle}>Référence</th>
                                <th style={thStyle}>Client</th>
                                <th style={thStyle}>Type d'Accident</th>
                                <th style={thStyle}>Statut</th>
                                <th style={thStyle}>Action Rapide</th>
                                <th style={thStyle}>Dossier</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filtered.length === 0 ? (
                                <tr>
                                    <td colSpan="6" style={{padding: '40px', textAlign: 'center', color: '#64748B'}}>
                                        Aucun dossier ne correspond.
                                    </td>
                                </tr>
                            ) : (
                                filtered.map(s => (
                                    <tr key={s.id} style={trStyle}>
                                        <td style={tdStyle}><span style={idBadge}>#SIN-{s.id}</span></td>
                                        <td style={tdStyle}><strong>{s.client?.name || "Client inconnu"}</strong></td>
                                        <td style={tdStyle}>
                                            <div style={typeWrapper}><FaCarCrash color="#64748B"/> {s.type_accident || "Non précisé"}</div>
                                        </td>
                                        <td style={tdStyle}>
                                            <span style={statusTag(s.statut)}>
                                                <FaCircle size={8} style={{marginRight: '6px'}}/> {s.statut}
                                            </span>
                                        </td>
                                        <td style={tdStyle}>
                                            <select 
                                                style={quickSelect} 
                                                value={s.statut?.toLowerCase()}
                                                onChange={(e) => handleQuickUpdate(s.id, e.target.value)}
                                            >
                                                <option value="en attente">En attente</option>
                                                <option value="en cours">En cours</option>
                                                <option value="valide">Valider</option>
                                                <option value="rejete">Rejeter</option>
                                                <option value="termine">Terminer</option>
                                            </select>
                                        </td>
                                        <td style={tdStyle}>
                                            <Link to={`/employe/sinistre/${s.id}`} style={linkStyle}>
                                                Gérer <FaChevronRight size={10} />
                                            </Link>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </main>
        </div>
    );
};

// --- DESIGN SYSTEM MIS À JOUR ---
const layout = { display: 'flex', backgroundColor: '#F8FAFC', minHeight: '100vh' };
const mainContent = { flex: 1, padding: '40px', marginLeft: '250px' };
const headerContainer = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' };
const mainTitle = { fontSize: '28px', fontWeight: '800', color: '#1E293B', margin: 0 };
const subTitle = { color: '#64748B', fontSize: '14px', marginTop: '4px' };
const refreshBtn = { display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 18px', backgroundColor: 'white', border: '1px solid #E2E8F0', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', color: '#475569' };
const toolbar = { display: 'flex', gap: '15px', marginBottom: '25px' };
const searchBox = { flex: 1, display: 'flex', alignItems: 'center', gap: '12px', backgroundColor: 'white', padding: '12px 18px', borderRadius: '12px', border: '1px solid #E2E8F0' };
const inputBase = { border: 'none', outline: 'none', width: '100%', fontSize: '15px', color: '#1E293B' };
const filterBox = { display: 'flex', alignItems: 'center', gap: '10px', backgroundColor: 'white', padding: '0 15px', borderRadius: '12px', border: '1px solid #E2E8F0' };
const selectBase = { border: 'none', outline: 'none', height: '100%', fontWeight: '600', color: '#475569', cursor: 'pointer', backgroundColor: 'transparent' };
const tableCard = { backgroundColor: 'white', borderRadius: '16px', boxShadow: '0 4px 20px -5px rgba(0,0,0,0.05)', overflow: 'hidden', border: '1px solid #E2E8F0' };
const fullTable = { width: '100%', borderCollapse: 'collapse' };
const thStyle = { textAlign: 'left', padding: '18px 24px', backgroundColor: '#F8FAFC', color: '#64748B', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.05em' };
const tdStyle = { padding: '20px 24px', borderBottom: '1px solid #F1F5F9', fontSize: '14px', color: '#334155' };
const trStyle = { transition: '0.2s' };
const idBadge = { backgroundColor: '#F1F5F9', padding: '4px 10px', borderRadius: '6px', fontSize: '12px', fontWeight: '800', color: '#475569' };
const typeWrapper = { display: 'flex', alignItems: 'center', gap: '8px', color: '#64748B' };

const statusTag = (s) => {
    const status = s?.toLowerCase();
    let bg = '#FEF3C7'; let color = '#92400E'; // Default: En attente

    if (status === 'valide' || status === 'approuvé') { bg = '#DCFCE7'; color = '#166534'; }
    else if (status === 'rejete' || status === 'rejeté') { bg = '#FEE2E2'; color = '#991B1B'; }
    else if (status === 'en cours' || status === 'en_cours') { bg = '#DBEAFE'; color = '#1E40AF'; }
    else if (status === 'termine' || status === 'terminé') { bg = '#E2E8F0'; color = '#475569'; } // Gris pour Terminé

    return {
        display: 'inline-flex', alignItems: 'center', padding: '4px 12px', borderRadius: '20px', fontSize: '11px', fontWeight: 'bold', textTransform: 'uppercase',
        backgroundColor: bg, color: color
    };
};

const quickSelect = { padding: '6px 10px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px', backgroundColor: '#F8FAFC', cursor: 'pointer' };
const linkStyle = { color: '#0056A6', textDecoration: 'none', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '5px' };
const loaderStyle = { display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', fontWeight: 'bold', color: '#0056A6' };
const theadRow = { backgroundColor: '#F8FAFC', borderBottom: '2px solid #E2E8F0' };

export default SinistresATraiter;