import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { FaArrowLeft, FaCheck, FaTimes, FaCalendarAlt, FaUser } from 'react-icons/fa';

const AdminSinistreDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [sinistre, setSinistre] = useState(null);

    useEffect(() => {
        const fetchDetails = async () => {
            try {
                const res = await api.get(`/admin/sinistres/${id}`);
                setSinistre(res.data);
            } catch (err) { console.error(err); }
        };
        fetchDetails();
    }, [id]);

    const handleUpdateStatus = async (newStatus) => {
        try {
            await api.put(`/admin/sinistres/${id}/statut`, { statut: newStatus });
            setSinistre({ ...sinistre, statut: newStatus }); 
            alert(`Le sinistre est désormais : ${newStatus}`);
        } catch (err) { alert("Erreur lors de la mise à jour"); }
    };

    if (!sinistre) return <div style={loadingStyle}>Chargement du dossier...</div>;

    return (
        <div style={container}>
            {/* Header avec bouton retour */}
            <div style={header}>
                <button onClick={() => navigate(-1)} style={backBtn}><FaArrowLeft /> Retour</button>
                <h2 style={title}>Dossier Sinistre #{sinistre.id}</h2>
            </div>

            <div style={contentGrid}>
                {/* Colonne Gauche : Infos */}
                <div style={infoCard}>
                    <h3 style={subTitle}>Informations Générales</h3>
                    <div style={infoRow}><FaUser color="#64748B"/> <strong>Client :</strong> {sinistre.client?.name}</div>
                    <div style={infoRow}><FaCalendarAlt color="#64748B"/> <strong>Date :</strong> {sinistre.date_accident}</div>
                    <div style={infoRow}><strong>Type :</strong> {sinistre.type_accident}</div>
                    <div style={infoRow}>
                        <strong>Statut :</strong> 
                        <span style={getBadgeStyle(sinistre.statut)}>{sinistre.statut}</span>
                    </div>
                    <div style={descriptionBox}>
                        <strong>Description :</strong><br/>
                        {sinistre.description || "Aucune description fournie."}
                    </div>
                </div>

                {/* Colonne Droite : Informations (sans actions) */}
                <div style={actionCard}>
                    <h3 style={subTitle}>Informations</h3>
                    <p style={helpText}>Ce dossier ne nécessite aucune action admin depuis cet écran.</p>
                </div>
            </div>
        </div>
    );
};

// --- STYLES CORRIGÉS POUR L'ESPACE GAUCHE ---
const container = { 
    padding: '40px', 
    backgroundColor: '#F1F5F9', 
    minHeight: '100vh',
    marginLeft: '50px', // Écarte le contenu de la Sidebar (280px)
    width: 'calc(100% - 280px)', // Prend tout le reste de l'écran sans déborder
    boxSizing: 'border-box' // Empêche le padding d'ajouter de la largeur
};

const header = { display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '30px' };
const backBtn = { border: 'none', background: 'white', padding: '10px 15px', borderRadius: '8px', cursor: 'pointer', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '600' };
const title = { margin: 0, fontSize: '24px', color: '#1E293B', fontWeight: '800' };

// Grille adaptative
const contentGrid = { 
    display: 'grid', 
    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', 
    gap: '30px' 
};

const infoCard = { background: 'white', padding: '30px', borderRadius: '16px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' };
const actionCard = { background: 'white', padding: '30px', borderRadius: '16px', border: '1px solid #E2E8F0', height: 'fit-content' };
const subTitle = { fontSize: '18px', marginBottom: '20px', color: '#334155', borderBottom: '1px solid #F1F5F9', paddingBottom: '10px', fontWeight: '700' };
const infoRow = { marginBottom: '15px', display: 'flex', alignItems: 'center', gap: '10px', fontSize: '15px' };
const descriptionBox = { marginTop: '20px', padding: '15px', backgroundColor: '#F8FAFC', borderRadius: '8px', color: '#475569', lineHeight: '1.6', border: '1px inset #F1F5F9' };
const helpText = { fontSize: '13px', color: '#64748B', marginBottom: '20px' };

const btnApprove = { width: '100%', padding: '14px', backgroundColor: '#10B981', color: 'white', border: 'none', borderRadius: '10px', cursor: 'pointer', marginBottom: '12px', fontWeight: 'bold', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', transition: '0.2s' };
const btnReject = { width: '100%', padding: '14px', backgroundColor: '#EF4444', color: 'white', border: 'none', borderRadius: '10px', cursor: 'pointer', marginBottom: '12px', fontWeight: 'bold', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', transition: '0.2s' };
const btnComplete = { width: '100%', padding: '14px', backgroundColor: '#0056A6', color: 'white', border: 'none', borderRadius: '10px', cursor: 'pointer', fontWeight: 'bold', transition: '0.2s' };

const getBadgeStyle = (status) => ({
    marginLeft: '10px',
    padding: '6px 14px',
    borderRadius: '20px',
    fontSize: '12px',
    fontWeight: '800',
    textTransform: 'uppercase',
    backgroundColor: status === 'En cours' ? '#FEF3C7' : status === 'Validé' ? '#D1FAE5' : '#FEE2E2',
    color: status === 'En cours' ? '#92400E' : status === 'Validé' ? '#065F46' : '#991B1B'
});

const loadingStyle = { padding: '100px', textAlign: 'center', color: '#0056A6', fontWeight: 'bold' };

export default AdminSinistreDetails;