import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import { FaTrash, FaUserTag, FaEnvelope, FaIdBadge, FaSearch, FaPlus, FaEdit, FaTimes, FaSave } from 'react-icons/fa';

const AdminUserList = () => {
    const [users, setUsers] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [roleFilter, setRoleFilter] = useState("all");

    const [loading, setLoading] = useState(true);
    
    // Modal & Form states
    const [showModal, setShowModal] = useState(false);
    const [editingUser, setEditingUser] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        role: 'employe',
        // Champs spécifiques selon le rôle
        num_agrement: '',
        employe_id: '',
        admin_id: ''
    });
    const [formLoading, setFormLoading] = useState(false);

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            const res = await api.get('/admin/users');
            setUsers(res.data);
        } catch (err) {
            console.error("Erreur chargement utilisateurs:", err);
        } finally {
            setLoading(false);
        }
    };

    const openCreateModal = () => {
        setEditingUser(null);
        setFormData({ name: '', email: '', password: '', role: 'employe', num_agrement: '', employe_id: '', admin_id: '' });
        setShowModal(true);
    };

    const openEditModal = (user) => {
        setEditingUser(user);
        setFormData({ 
            name: user.name, 
            email: user.email, 
            password: '', 
            role: user.role,
            num_agrement: user.num_agrement || '',
            employe_id: user.employe_id || '',
            admin_id: user.admin_id || ''
        });
        setShowModal(true);
    };

    const closeModal = () => {
        setShowModal(false);
        setEditingUser(null);
        setFormData({ name: '', email: '', password: '', role: 'employe', num_agrement: '', employe_id: '', admin_id: '' });
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setFormLoading(true);

        try {
            if (editingUser) {
                // Modification
                const payload = { ...formData };
                if (!payload.password) delete payload.password; // Ne pas envoyer le mdp vide
                await api.put(`/admin/users/${editingUser.id}`, payload);
                alert("Utilisateur modifié avec succès !");
            } else {
                // Création
                await api.post('/admin/users', formData);
                alert("Utilisateur créé avec succès !");
            }
            closeModal();
            fetchUsers();
        } catch (err) {
            const msg = err.response?.data?.message || "Erreur lors de l'opération.";
            alert(msg);
        } finally {
            setFormLoading(false);
        }
    };

    const handleDelete = async (id, name) => {
        if (window.confirm(`⚠️ Action irréversible : Supprimer définitivement l'utilisateur ${name} ?`)) {
            try {
                await api.delete(`/admin/users/${id}`);
                setUsers(users.filter(u => u.id !== id));
                alert("Utilisateur supprimé.");
            } catch (err) {
                alert("Erreur lors de la suppression. L'utilisateur est peut-être lié à des dossiers actifs.");
            }
        }
    };

    // Filtrage dynamique : recherche + filtre par rôle
    const filteredUsers = users.filter(user => {
        const matchesRole = roleFilter === 'all' ? true : String(user.role || '').toLowerCase() === roleFilter;
        const term = searchTerm.toLowerCase();
        const matchesSearch =
            String(user.name || '').toLowerCase().includes(term) ||
            String(user.email || '').toLowerCase().includes(term);
        return matchesRole && matchesSearch;
    });

    if (loading) return <div style={loaderStyle}>Chargement de la base utilisateurs...</div>;

    return (
        <div style={pageContainer}>
            <div style={headerSection}>
                <div>
                    <h2 style={title}>Gestion des Utilisateurs</h2>
                    <p style={subtitle}>Créez, modifiez et supprimez les comptes employés et experts.</p>
                </div>
                <button style={btnAdd} onClick={openCreateModal}>
                    <FaPlus /> Ajouter un utilisateur
                </button>
            </div>

            <div style={{ display: 'flex', gap: '12px', alignItems: 'center', marginBottom: '20px' }}>
                <div style={searchBarContainer}>
                    <FaSearch style={searchIcon} />
                    <input 
                        type="text" 
                        placeholder="Rechercher un nom ou un email..."
                        style={searchInput}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>

                <div>
                    <select
                        value={roleFilter}
                        onChange={(e) => setRoleFilter(e.target.value)}

                        style={{
                            width: '220px',
                            padding: '10px 12px',
                            marginLeft:'100px',
                            marginBottom:'20px',
                            borderRadius: '10px',
                            border: '1px solid #E2E8F0',
                            outline: 'none',
                            fontSize: '14px',
                            fontWeight: '600',
                            color: '#1E293B',
                            background: 'white',
                            cursor: 'pointer'
                        }}
                    >
                        <option value="all">Tous les rôles</option>
                        <option value="admin">admin</option>
                        <option value="expert">expert</option>
                        <option value="employe">employé</option>
                        <option value="client">client</option>
                    </select>
                </div>
            </div>

            <div style={tableWrapper}>
                <table style={table}>
                    <thead>
                        <tr style={thRow}>
                            <th style={th}><FaIdBadge /> ID</th>
                            <th style={th}>Utilisateur</th>
                            <th style={th}><FaEnvelope /> Email</th>
                            <th style={th}><FaUserTag /> Rôle</th>
                            <th style={th} align="right">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredUsers.map(user => (
                            <tr key={user.id} style={tr}>
                                <td style={td}>#{user.id}</td>
                                <td style={td}>
                                    <div style={userCell}>
                                        <div style={avatar(user.role)}>{user.name.charAt(0)}</div>
                                        <span style={userName}>{user.name}</span>
                                    </div>
                                </td>
                                <td style={td}>{user.email}</td>
                                <td style={td}>
                                    <span style={roleBadge(user.role)}>{user.role}</span>
                                </td>
                                <td style={td} align="right">
                                    <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                                        <button 
                                            onClick={() => openEditModal(user)} 
                                            style={editBtn}
                                            title="Modifier"
                                        >
                                            <FaEdit /> Modifier
                                        </button>
                                        <button 
                                            onClick={() => handleDelete(user.id, user.name)} 
                                            style={deleteBtn}
                                            title="Supprimer"
                                        >
                                            <FaTrash /> Supprimer
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {filteredUsers.length === 0 && (
                    <div style={emptyState}>Aucun utilisateur trouvé.</div>
                )}
            </div>

            {/* ==================== MODAL ==================== */}
            {showModal && (
                <div style={modalOverlay}>
                    <div style={modalContent}>
                        <div style={modalHeader}>
                            <h3 style={modalTitle}>
                                {editingUser ? 'Modifier un utilisateur' : 'Ajouter un utilisateur'}
                            </h3>
                            <button onClick={closeModal} style={closeBtn}><FaTimes /></button>
                        </div>

                        <form onSubmit={handleSubmit} style={formStyle}>
                            <div style={formGroup}>
                                <label style={label}>Nom complet *</label>
                                <input 
                                    type="text" 
                                    name="name" 
                                    value={formData.name}
                                    onChange={handleChange}
                                    style={input}
                                    required
                                    placeholder="Ex: Jean Dupont"
                                />
                            </div>

                            <div style={formGroup}>
                                <label style={label}>Email *</label>
                                <input 
                                    type="email" 
                                    name="email" 
                                    value={formData.email}
                                    onChange={handleChange}
                                    style={input}
                                    required
                                    placeholder="Ex: jean@assurance.com"
                                />
                            </div>

                            <div style={formGroup}>
                                <label style={label}>
                                    {editingUser ? 'Nouveau mot de passe (laisser vide pour ne pas changer)' : 'Mot de passe *'}
                                </label>
                                <input 
                                    type="password" 
                                    name="password" 
                                    value={formData.password}
                                    onChange={handleChange}
                                    style={input}
                                    required={!editingUser}
                                    placeholder={editingUser ? "••••••••" : "Min. 8 caractères"}
                                />
                            </div>

                            <div style={formGroup}>
                                <label style={label}>Rôle *</label>
                                <select 
                                    name="role" 
                                    value={formData.role}
                                    onChange={handleChange}
                                    style={input}
                                    required
                                >
                                    <option value="employe">Employé</option>
                                    <option value="expert">Expert</option>
                                    <option value="admin">Administrateur</option>
                                   

                                </select>
                            </div>

                            {/* Champs spécifiques selon le rôle */}
                            {formData.role === 'expert' && (
                                <div style={formGroup}>
                                    <label style={label}>Numéro d'agrément *</label>
                                    <input 
                                        type="text" 
                                        name="num_agrement" 
                                        value={formData.num_agrement}
                                        onChange={handleChange}
                                        style={input}
                                        required
                                        placeholder="Ex: AGT-2024-001"
                                    />
                                </div>
                            )}

                            {formData.role === 'employe' && (
                                <div style={formGroup}>
                                    <label style={label}>Matricule Employé *</label>
                                    <input 
                                        type="text" 
                                        name="employe_id" 
                                        value={formData.employe_id}
                                        onChange={handleChange}
                                        style={input}
                                        required
                                        placeholder="Ex: EMP-12345"
                                    />
                                </div>
                            )}

                            {formData.role === 'admin' && (
                                <div style={formGroup}>
                                    <label style={label}>ID Administrateur *</label>
                                    <input 
                                        type="text" 
                                        name="admin_id" 
                                        value={formData.admin_id}
                                        onChange={handleChange}
                                        style={input}
                                        required
                                        placeholder="Ex: ADM-001"
                                    />
                                </div>
                            )}

                            <div style={formActions}>
                                <button type="button" onClick={closeModal} style={btnCancel}>
                                    <FaTimes /> Annuler
                                </button>
                                <button type="submit" disabled={formLoading} style={btnSave}>
                                    <FaSave /> {formLoading ? 'Enregistrement...' : (editingUser ? 'Enregistrer' : 'Créer')}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

// --- STYLES ---
const pageContainer = { 
    padding: '40px', 
    backgroundColor: 'transparent',
    minHeight: '100%'
};

const headerSection = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' };
const title = { fontSize: '24px', fontWeight: '800', color: '#1E293B', margin: 0 };
const subtitle = { color: '#64748B', fontSize: '14px', marginTop: '5px' };

const btnAdd = { 
    backgroundColor: '#0056A6', color: 'white', border: 'none', padding: '12px 20px', 
    borderRadius: '10px', cursor: 'pointer', fontWeight: '700', fontSize: '14px',
    display: 'inline-flex', alignItems: 'center', gap: '8px', transition: '0.2s'
};

const searchBarContainer = { position: 'relative', width: '350px', marginBottom: '20px' };
const searchIcon = { position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94A3B8' };
const searchInput = { width: '100%', padding: '10px 10px 10px 40px', borderRadius: '10px', border: '1px solid #E2E8F0', outline: 'none', fontSize: '14px' };

const tableWrapper = { backgroundColor: 'white', borderRadius: '16px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)', overflow: 'hidden' };
const table = { width: '100%', borderCollapse: 'collapse' };
const thRow = { backgroundColor: '#F8FAFC', borderBottom: '2px solid #F1F5F9' };
const th = { padding: '15px 20px', textAlign: 'left', color: '#64748B', fontSize: '13px', fontWeight: '600' };
const tr = { borderBottom: '1px solid #F1F5F9', transition: '0.2s' };
const td = { padding: '15px 20px', fontSize: '14px', color: '#475569' };

const userCell = { display: 'flex', alignItems: 'center', gap: '12px' };
const userName = { fontWeight: '700', color: '#1E293B' };
const avatar = (role) => ({
    width: '32px', height: '32px', borderRadius: '50%', 
    backgroundColor: role === 'admin' ? '#0056A6' : role === 'employe' ? '#6366F1' : '#10B981',
    color: 'white',
    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: 'bold'
});

const roleBadge = (role) => ({
    padding: '4px 12px', borderRadius: '20px', fontSize: '11px', fontWeight: '800', textTransform: 'uppercase',
    backgroundColor: role === 'admin' ? '#DBEAFE' : role === 'employe' ? '#E0E7FF' : '#D1FAE5',
    color: role === 'admin' ? '#1E40AF' : role === 'employe' ? '#4338CA' : '#166534'
});

const editBtn = { 
    backgroundColor: '#EFF6FF', color: '#2563EB', border: 'none', padding: '8px 15px', 
    borderRadius: '8px', cursor: 'pointer', fontWeight: '700', fontSize: '12px',
    display: 'inline-flex', alignItems: 'center', gap: '6px', transition: '0.2s'
};

const deleteBtn = { 
    backgroundColor: '#FFF1F2', color: '#E11D48', border: 'none', padding: '8px 15px', 
    borderRadius: '8px', cursor: 'pointer', fontWeight: '700', fontSize: '12px',
    display: 'inline-flex', alignItems: 'center', gap: '6px', transition: '0.2s'
};

const emptyState = { padding: '40px', textAlign: 'center', color: '#94A3B8', fontSize: '14px' };
const loaderStyle = { padding: '100px', textAlign: 'center', color: '#0056A6', fontWeight: 'bold' };

// --- MODAL STYLES ---
const modalOverlay = {
    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1000,
    display: 'flex', alignItems: 'center', justifyContent: 'center'
};

const modalContent = {
    backgroundColor: 'white', borderRadius: '16px', width: '100%', maxWidth: '500px',
    padding: '30px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)'
};

const modalHeader = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px' };
const modalTitle = { fontSize: '20px', fontWeight: '800', color: '#1E293B', margin: 0 };
const closeBtn = { background: 'none', border: 'none', cursor: 'pointer', color: '#64748B', fontSize: '18px' };

const formStyle = { display: 'flex', flexDirection: 'column', gap: '18px' };
const formGroup = { display: 'flex', flexDirection: 'column', gap: '6px' };
const label = { fontSize: '13px', fontWeight: '600', color: '#475569' };
const input = { padding: '12px 15px', borderRadius: '10px', border: '1px solid #E2E8F0', fontSize: '14px', outline: 'none' };

const formActions = { display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '10px' };
const btnCancel = { 
    padding: '12px 20px', borderRadius: '10px', border: '1px solid #E2E8F0', 
    backgroundColor: 'white', color: '#64748B', cursor: 'pointer', fontWeight: '700',
    display: 'inline-flex', alignItems: 'center', gap: '6px'
};
const btnSave = { 
    padding: '12px 20px', borderRadius: '10px', border: 'none', 
    backgroundColor: '#0056A6', color: 'white', cursor: 'pointer', fontWeight: '700',
    display: 'inline-flex', alignItems: 'center', gap: '6px'
};

export default AdminUserList;

