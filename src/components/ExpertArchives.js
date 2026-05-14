import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import Sidebar from './Sidebar';

import { 
    FaFilePdf, FaEdit, FaTrash, FaSearch, FaCar, FaFileContract, 
    FaUser, FaCalendarAlt, FaHashtag, FaFolderOpen, FaSpinner ,FaPhone
} from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';

const ExpertArchives = () => {
    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [pdfLoading, setPdfLoading] = useState({});
    const navigate = useNavigate();

    useEffect(() => {
        fetchArchives();
    }, []);

    const fetchArchives = async () => {
        setLoading(true);
        try {
            const res = await api.get('expert/archives');
            // On s'assure que res.data est bien le tableau attendu
            setReports(res.data); 
        } catch (err) { 
            console.error("Erreur chargement archives:", err); 
        } finally { 
            setLoading(false); 
        }
    };

    // --- SUPPRESSION (Correction de la route et rafraîchissement) ---
    const handleDelete = async (idRapport) => {
        if(!idRapport) return alert("ID du rapport introuvable");

        if(window.confirm("Voulez-vous supprimer ce rapport ? Le dossier repassera en attente d'expertise.")) {
            try {
                // Utilisation de la route plurielle définie dans api.php
                await api.delete(`expert/rapports/${idRapport}`);
                alert("Rapport supprimé.");
                fetchArchives(); // Recharge la liste proprement
            } catch (err) { 
                console.error("Erreur suppression:", err);
                alert("Erreur technique lors de la suppression."); 
            }
        }
    };

    // --- GÉNÉRATION PDF (Correction du Blob et du Nom de fichier) ---
    const generatePdf = async (idSinistre) => {
        setPdfLoading(prev => ({ ...prev, [idSinistre]: true }));
        try {
            const response = await api.get(`expert/generate-pdf/${idSinistre}`, {
                responseType: 'blob', // Crucial pour recevoir le fichier binaire
            });

            // Création du lien de téléchargement
            const blob = new Blob([response.data], { type: 'application/pdf' });
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            
            // Nom du fichier dynamique
            link.setAttribute('download', `Rapport_Expertise_${idSinistre}.pdf`);
            document.body.appendChild(link);
            link.click();
            
            // Nettoyage
            link.parentNode.removeChild(link);
            window.URL.revokeObjectURL(url);
        } catch (err) {
            console.error("Erreur PDF:", err);
            alert("Erreur lors de la génération. Vérifiez que la vue PDF existe sur le serveur.");
        } finally {
            setPdfLoading(prev => ({ ...prev, [idSinistre]: false }));
        }
    };

    // Filtrage dynamique
    const filteredReports = reports.filter(r => 
        (r.numero_sinistre && r.numero_sinistre.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (r.client?.name && r.client.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (r.rapport?.marque_modele && r.rapport.marque_modele.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    if (loading) return <div style={loaderStyle}><FaSpinner className="spinner" /></div>;

    return (
        <div style={{ display: 'flex', backgroundColor: '#f8fafc', minHeight: '100vh' }}>
            <Sidebar role="expert" />
            
            <main style={{ flex: 1, padding: '25px' }}>
                <div style={styles.header}>
                    <div>
                        <h2 style={{margin:0, color:'#1e293b', display:'flex', alignItems:'center', gap:'10px'}}>
                            <FaFolderOpen color="#0055a4"/> Archives des Expertises
                        </h2>
                        <p style={{margin:0, color:'#64748b', fontSize:'14px'}}>Consultez et gérez vos rapports certifiés.</p>
                    </div>
                    
                    <div style={styles.searchBar}>
                        <FaSearch color="#94a3b8" />
                        <input 
                            type="text" 
                            placeholder="Dossier, client ou véhicule..." 
                            style={styles.searchInput}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>

                <div style={styles.tableCard}>
                    <table style={styles.table}>
                        <thead>
                            <tr style={styles.tableHeader}>
                                <th style={styles.th}><FaHashtag /> N° Dossier</th>
                                <th style={styles.th}><FaUser /> Client</th>
                                <th style={styles.th}><FaPhone /> Téléphone</th>
                                <th style={styles.th}><FaFileContract />N°Police</th>
                                <th style={styles.th}><FaCar /> Véhicule</th>
                                <th style={styles.th}><FaCalendarAlt /> Date</th>
                                <th style={{...styles.th, textAlign: 'center'}}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredReports.map((sinistre) => (
                                <tr key={sinistre.id} style={styles.tr}>
                                    <td style={styles.td}>
                                        {/* CORRECTION : Affichage forcé du numéro ou de l'ID */}
                                        <span style={styles.idBadge}>
                                            {sinistre.numero_sinistre ? `#${sinistre.numero_sinistre}` : `#${sinistre.id}`}
                                        </span>
                                    </td>
                                    <td style={styles.td}>
                                        <div style={{fontWeight:'700', color:'#1e293b'}}>{sinistre.client?.name || 'Inconnu'}</div>
                                        <div style={{fontSize:'11px', color:'#64748b'}}>{sinistre.client?.email}</div>
                                    </td>
                                    <td style={styles.td}>
                <span style={{color: '#475569'}}>{sinistre.client?.telephone || 'Non fourni'}</span>
            </td>
                                    <td style={styles.td}>
                                        <span style={styles.policeText}>{sinistre.client?.num_police || '---'}</span>
                                    </td>
                                    <td style={styles.td}>
                                        <div style={styles.carText}>{sinistre.rapport?.marque_modele || 'Non identifié'}</div>
                                        <div style={{fontSize:'11px', color:'#94a3b8'}}>VIN: {sinistre.rapport?.vin || '---'}</div>
                                    </td>
                                    <td style={styles.td}>
                                        {sinistre.rapport ? new Date(sinistre.rapport.created_at).toLocaleDateString('fr-FR') : '---'}
                                    </td>
                                    <td style={styles.actionTd}>
                                        {/* Bouton MODIFIER : Redirige vers le formulaire pré-rempli */}
                                        <button 
                                            onClick={() => navigate(`/expert/report/${sinistre.id}`)} 
                                            style={styles.btnEdit} 
                                            title="Modifier l'expertise"
                                        >
                                            <FaEdit />
                                        </button>
                                        
                                        {/* Bouton PDF */}
                                        <button 
                                            onClick={() => generatePdf(sinistre.id)} 
                                            style={styles.btnPdf} 
                                            title="Télécharger PDF"
                                            disabled={pdfLoading[sinistre.id]}
                                        >
                                            {pdfLoading[sinistre.id] ? <FaSpinner className="spinner" /> : <FaFilePdf />}
                                        </button>

                                        {/* Bouton SUPPRIMER */}
                                        {sinistre.rapport && (
                                            <button 
                                                onClick={() => handleDelete(sinistre.rapport.id)} 
                                                style={styles.btnDelete} 
                                                title="Supprimer le rapport"
                                            >
                                                <FaTrash />
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {filteredReports.length === 0 && (
                        <div style={styles.emptyState}>Aucun résultat trouvé.</div>
                    )}
                </div>
            </main>
            <style>{`.spinner { animation: spin 1s linear infinite; } @keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
    );
};

// --- STYLES ---
const styles = {
    header: { display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'25px', background:'white', padding:'20px', borderRadius:'12px', boxShadow:'0 2px 4px rgba(0,0,0,0.05)' },
    searchBar: { display:'flex', alignItems:'center', gap:'10px', background:'#f1f5f9', padding:'10px 15px', borderRadius:'8px', width:'350px' },
    searchInput: { border:'none', background:'transparent', outline:'none', width:'100%', fontSize:'14px' },
    tableCard: { background:'white', borderRadius:'12px', boxShadow:'0 4px 6px -1px rgba(0,0,0,0.1)', overflow:'hidden' },
    table: { width:'100%', borderCollapse:'collapse' },
    tableHeader: { background:'#f8fafc', borderBottom:'2px solid #e2e8f0' },
    th: { padding:'15px', textAlign:'left', fontSize:'13px', fontWeight:'700', color:'#475569', textTransform:'uppercase' },
    tr: { borderBottom:'1px solid #f1f5f9', transition:'0.2s' },
    td: { padding:'15px', fontSize:'14px', color:'#334155' },
    idBadge: { background:'#e0f2fe', color:'#0369a1', padding:'4px 8px', borderRadius:'6px', fontWeight:'800', fontSize:'12px' },
    policeText: { fontFamily:'monospace', fontWeight:'600', color:'#059669' },
    carText: { fontWeight:'700', color:'#1e293b' },
    actionTd: { display:'flex', gap:'8px', justifyContent:'center', padding:'15px' },
    btnEdit: { background:'#f1f5f9', color:'#0f172a', border:'none', padding:'10px', borderRadius:'6px', cursor:'pointer' },
    btnPdf: { background:'#fee2e2', color:'#dc2626', border:'none', padding:'10px', borderRadius:'6px', cursor:'pointer' },
    btnDelete: { background:'#fff1f2', color:'#e11d48', border:'none', padding:'10px', borderRadius:'6px', cursor:'pointer' },
    emptyState: { padding:'40px', textAlign:'center', color:'#94a3b8' }
};
const loaderStyle = { height:'100vh', display:'flex', justifyContent:'center', alignItems:'center', background:'#f8fafc' };

export default ExpertArchives;