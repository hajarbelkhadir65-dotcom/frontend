import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import Sidebar from './Sidebar';
import { 
    FaArrowLeft, FaSpinner, FaCamera, FaSearchPlus, 
    FaTimes, FaTools, FaCloudUploadAlt, FaDownload, 
    FaCheckCircle, FaProjectDiagram
} from 'react-icons/fa';

const baseURL = api.defaults.baseURL.replace('/api', '') + '/';

// --- COMPOSANT INTERNE POUR L'AFFICHAGE SÉCURISÉ ---
const SecureImage = ({ path, style, alt }) => {
    const [source, setSource] = useState(null);

    useEffect(() => {
        const loadImg = async () => {
            try {
                const response = await api.get(
                    `/photos/download?path=${encodeURIComponent(path)}&preview=1`,
                    { responseType: "blob" }
                );
                const url = window.URL.createObjectURL(new Blob([response.data], { type: response.headers['content-type'] }));
                setSource(url);
            } catch (err) {
                console.error("Erreur image:", err);
            }
        };
        loadImg();
    }, [path]);

    if (!source) return <div style={{...style, backgroundColor: '#eee', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px'}}>...</div>;
    return <img src={source} style={style} alt={alt} />;
};

const ExpertReportForm = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [sinistre, setSinistre] = useState(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [selectedImage, setSelectedImage] = useState(null);

    const [expertPhotos, setExpertPhotos] = useState([]);
    const [previews, setPreviews] = useState([]);
    const [maquetteFile, setMaquetteFile] = useState(null);
    const [maquettePreview, setMaquettePreview] = useState(null);

    const [formData, setFormData] = useState({
        marque_modele: '',
        vin: '', 
        immatriculation: '', 
        km_compteur: '', 
        energie: 'Diesel',
        pieces_rechange: 0, 
        main_doeuvre: 0, 
        peinture: 0, 
        commentaires: ''
    });

    // --- FONCTION POUR LE ZOOM SÉCURISÉ ---
    const handleZoomSecure = async (path) => {
        try {
            const response = await api.get(
                `/photos/download?path=${encodeURIComponent(path)}&preview=1`,
                { responseType: "blob" }
            );
            const url = window.URL.createObjectURL(new Blob([response.data], { type: response.headers['content-type'] }));
            setSelectedImage(url);
        } catch (err) {
            alert("Erreur lors de l'ouverture de l'image");
        }
    };

    useEffect(() => {
        const loadData = async () => {
            try {
                const res = await api.get(`expert/sinistre-details/${id}`);
                if (res.data) {
                    setSinistre(res.data);
                    if (res.data.rapport) {
                        const r = res.data.rapport;
                        setFormData({
                            marque_modele: r.marque_modele || '',
                            vin: r.vin || '',
                            immatriculation: r.immatriculation || '',
                            km_compteur: r.km_compteur || '',
                            energie: r.energie || 'Diesel',
                            pieces_rechange: parseFloat(r.pieces_rechange) || 0,
                            main_doeuvre: parseFloat(r.main_doeuvre) || 0,
                            peinture: parseFloat(r.peinture) || 0,
                            commentaires: r.commentaires || ''
                        });
                    }
                }
            } catch (err) {
                console.error("Erreur de chargement:", err);
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, [id]);

    const totalHT = Number(formData.pieces_rechange) + Number(formData.main_doeuvre) + Number(formData.peinture);

    const handleFileChange = (e) => {
        const files = Array.from(e.target.files);
        if (files.length > 0) {
            const newPreviews = files.map(file => URL.createObjectURL(file));
            setExpertPhotos(prev => [...prev, ...files]);
            setPreviews(prev => [...prev, ...newPreviews]);
        }
    };

    const removePhoto = (index) => {
        URL.revokeObjectURL(previews[index]);
        setExpertPhotos(prev => prev.filter((_, i) => i !== index));
        setPreviews(prev => prev.filter((_, i) => i !== index));
    };

    const handleMaquetteChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            if (maquettePreview) URL.revokeObjectURL(maquettePreview);
            setMaquetteFile(file);
            setMaquettePreview(URL.createObjectURL(file));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        const data = new FormData();
        const storedUser = JSON.parse(localStorage.getItem('user'));
        
        data.append('sinistre_id', id);
        data.append('expert_id', storedUser?.id || ''); 
        data.append('total_ht', totalHT);
        data.append('estimation_degats', totalHT);

        Object.keys(formData).forEach(key => data.append(key, formData[key]));
        data.append('score_carrosserie', 5);
        data.append('score_moteur', 5);
        data.append('score_interieur', 5);
        data.append('score_essai_routier', 5);

        expertPhotos.forEach(file => data.append('expert_photos[]', file));
        if (maquetteFile) data.append('maquette_image', maquetteFile);

        try {
            await api.post('expert/save-rapport', data, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            alert("Rapport certifié avec succès !");
            navigate('/expert/archives');
        } catch (err) {
            alert(err.response?.data?.message || "Erreur lors de l'enregistrement.");
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return <div style={loaderStyle}><FaSpinner className="spinner" /></div>;

    return (
        <div style={{ display: 'flex', backgroundColor: '#f8fafc', minHeight: '100vh' }}>
            <Sidebar role="expert" />
            <main style={{ flex: 1, padding: '20px' }}>
                <div style={styles.header}>
                    <button onClick={() => navigate(-1)} style={styles.backBtn}><FaArrowLeft /></button>
                    <h2 style={{margin:0, fontSize: '20px'}}>Expertise : {sinistre.numero_sinistre ? `#${sinistre.numero_sinistre}` : `#${sinistre.id}` || '...'}</h2>
                </div>

                <div style={styles.mainLayout}>
                    <div style={styles.leftCol}>
                        <div style={styles.card}>
                            <h3 style={styles.cardTitle}><FaCamera color="#3b82f6"/> Photos du Client</h3>
                            <div style={styles.photoGrid}>
                                {(sinistre?.photos || sinistre?.photo || sinistre?.uploads || sinistre?.sinistre_photos || []).map((p, i) => (
                                    <div key={i} style={styles.photoBox}>
                                        {/* Utilisation du composant sécurisé */}
                                        <SecureImage path={p.path} style={styles.imgThumb} alt="" />
                                        <div style={styles.photoActions}>
                                            <button type="button" onClick={() => handleZoomSecure(p.path)} style={styles.actionBtn}><FaSearchPlus /></button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div style={styles.card}>
                            <h3 style={styles.cardTitle}><FaProjectDiagram color="#8b5cf6"/> Maquette de Localisation</h3>
                            {!maquettePreview ? (
                                <div style={styles.uploadZone}>
                                    <input type="file" onChange={handleMaquetteChange} accept="image/*" id="maquette" hidden />
                                    <label htmlFor="maquette" style={styles.uploadLabel}>
                                        <FaCloudUploadAlt size={24} /> 
                                        <span>Sélectionner la maquette annotée</span>
                                    </label>
                                </div>
                            ) : (
                                <div style={styles.previewWrapper}>
                                    <img src={maquettePreview} style={styles.maquetteImg} alt="Preview" />
                                    <button onClick={() => {setMaquetteFile(null); setMaquettePreview(null);}} style={styles.deleteBadge}>
                                        <FaTimes /> Supprimer / Remplacer
                                    </button>
                                </div>
                            )}
                        </div>

                        <div style={styles.card}>
                            <h3 style={styles.cardTitle}><FaCamera color="#3b82f6"/> Photos de l'Expert</h3>
                            <div style={styles.uploadZoneSmall}>
                                <input type="file" multiple onChange={handleFileChange} id="expert-files" hidden />
                                <label htmlFor="expert-files" style={styles.uploadLabelRow}>
                                    <FaCloudUploadAlt /> Ajouter des photos d'expertise
                                </label>
                            </div>
                            <div style={{...styles.photoGrid, marginTop: '15px'}}>
                                {previews.map((src, i) => (
                                    <div key={i} style={styles.expertPhotoBox}>
                                        <img src={src} style={styles.imgThumb} alt="" />
                                        <button onClick={() => removePhoto(i)} style={styles.deleteBadgeMini}><FaTimes size={10} /></button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} style={styles.rightCol}>
                        <div style={styles.cardSpecial}>
                            <h3 style={styles.cardTitle}><FaTools color="#0055a4"/> Identification & Chiffrage</h3>
                            <div style={styles.fieldFull}>
                                <label style={styles.labelBlue}>Marque & Modèle du Véhicule</label>
                                <input type="text" style={styles.inputEmphasis} value={formData.marque_modele} onChange={e => setFormData({...formData, marque_modele: e.target.value})} required />
                            </div>

                            <div style={styles.formRow}>
                                <div style={styles.flex1}>
                                    <label style={styles.labelBlue}>VIN</label>
                                    <input type="text" style={styles.input} value={formData.vin} onChange={e => setFormData({...formData, vin: e.target.value.toUpperCase()})} />
                                </div>
                                <div style={styles.flex1}>
                                    <label style={styles.labelBlue}>Immatriculation</label>
                                    <input type="text" style={styles.input} value={formData.immatriculation} onChange={e => setFormData({...formData, immatriculation: e.target.value})} />
                                </div>
                            </div>

                            <div style={styles.formRow}>
                                <div style={styles.flex1}>
                                    <label style={styles.labelBlue}>Kilométrage</label>
                                    <input type="number" style={styles.input} value={formData.km_compteur} onChange={e => setFormData({...formData, km_compteur: e.target.value})} />
                                </div>
                                <div style={styles.flex1}>
                                    <label style={styles.labelBlue}>Énergie</label>
                                    <select style={styles.input} value={formData.energie} onChange={e => setFormData({...formData, energie: e.target.value})}>
                                        <option value="Diesel">Diesel</option>
                                        <option value="Essence">Essence</option>
                                        <option value="Hybride">Hybride</option>
                                        <option value="Électrique">Électrique</option>
                                    </select>
                                </div>
                            </div>

                            <div style={styles.separator} />

                            <div style={styles.formRow}>
                                <div style={styles.flex1}>
                                    <label style={styles.labelBlue}>Pièces Rechange (DH)</label>
                                    <input type="number" style={styles.input} value={formData.pieces_rechange} onChange={e => setFormData({...formData, pieces_rechange: e.target.value})} />
                                </div>
                                <div style={styles.flex1}>
                                    <label style={styles.labelBlue}>Main d'œuvre (DH)</label>
                                    <input type="number" style={styles.input} value={formData.main_doeuvre} onChange={e => setFormData({...formData, main_doeuvre: e.target.value})} />
                                </div>
                            </div>

                            <div style={{width:'48%'}}>
                                <label style={styles.labelBlue}>Peinture (DH)</label>
                                <input type="number" style={styles.input} value={formData.peinture} onChange={e => setFormData({...formData, peinture: e.target.value})} />
                            </div>

                            <div style={styles.totalBox}>
                                <span style={{fontSize: '11px', fontWeight:'700'}}>MONTANT GLOBAL ESTIMÉ HT</span>
                                <h2 style={{margin: 0, fontSize: '28px'}}>{totalHT.toLocaleString()} DH</h2>
                            </div>

                            <div style={{marginTop: '15px'}}>
                                <label style={styles.labelBlue}>Conclusions techniques</label>
                                <textarea style={styles.textarea} value={formData.commentaires} onChange={e => setFormData({...formData, commentaires: e.target.value})} placeholder="Détails..." />
                            </div>

                            <button type="submit" style={styles.submitBtn} disabled={submitting}>
                                {submitting ? <FaSpinner className="spinner" /> : <><FaCheckCircle size={18}/> Certifier le Rapport</>}
                            </button>
                        </div>
                    </form>
                </div>

                {selectedImage && (
                    <div style={styles.modalOverlay} onClick={() => setSelectedImage(null)}>
                        <div style={{position:'relative'}}>
                             <button style={styles.closeBtn}><FaTimes/></button>
                             <img src={selectedImage} style={styles.modalImg} alt="Zoom" />
                        </div>
                    </div>
                )}
            </main>
            <style>{`.spinner { animation: spin 1s linear infinite; } @keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
    );
};

// Styles inchangés
const styles = {
    header: { display:'flex', alignItems:'center', gap:'20px', marginBottom:'20px', background:'white', padding:'15px', borderRadius:'12px', boxShadow:'0 2px 4px rgba(0,0,0,0.05)' },
    backBtn: { background: '#f1f5f9', border: 'none', padding: '8px', borderRadius: '6px', cursor: 'pointer' },
    mainLayout: { display:'grid', gridTemplateColumns: '1.2fr 1fr', gap: '20px' },
    leftCol: { display: 'flex', flexDirection: 'column', gap: '20px' },
    rightCol: { position: 'sticky', top: '20px' },
    card: { background:'white', padding:'18px', borderRadius:'12px', boxShadow:'0 1px 3px rgba(0,0,0,0.1)', border:'1px solid #e2e8f0' },
    cardSpecial: { background:'white', padding:'18px', borderRadius:'12px', boxShadow:'0 1px 3px rgba(0,0,0,0.1)', borderLeft: '1px solid #e2e8f0', borderRight: '1px solid #e2e8f0', borderBottom: '1px solid #e2e8f0', borderTop: '5px solid #0055a4' },
    cardTitle: { fontSize:'15px', fontWeight: '800', marginBottom:'15px', display:'flex', alignItems:'center', gap:'10px', color:'#1e293b' },
    photoGrid: { display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(110px, 1fr))', gap:'10px' },
    photoBox: { height:'110px', borderRadius:'8px', overflow:'hidden', position:'relative', background:'#f1f5f9' },
    expertPhotoBox: { height:'110px', borderRadius:'8px', overflow:'hidden', position:'relative', border: '2px solid #3b82f6' },
    imgThumb: { width:'100%', height:'100%', objectFit:'cover' },
    photoActions: { position:'absolute', top:0, left:0, width:'100%', height:'100%', background:'rgba(0,0,0,0.2)', display:'flex', justifyContent:'center', alignItems:'center', gap:'8px' },
    actionBtn: { border:'none', background:'#3b82f6', color:'white', width:'28px', height:'28px', borderRadius:'6px', cursor:'pointer', display:'flex', justifyContent:'center', alignItems:'center' },
    uploadZone: { border: '2px dashed #cbd5e1', padding: '20px', borderRadius: '10px', textAlign: 'center', background: '#f8fafc' },
    uploadZoneSmall: { border: '2px dashed #3b82f6', background: '#eff6ff', padding: '10px', borderRadius: '8px', textAlign: 'center' },
    uploadLabel: { cursor:'pointer', color:'#64748b', fontSize:'12px', display:'flex', flexDirection:'column', alignItems:'center', gap:'8px', fontWeight:'600' },
    uploadLabelRow: { cursor:'pointer', color:'#1d4ed8', fontSize:'13px', display:'flex', alignItems:'center', justifyContent:'center', gap:'8px', fontWeight:'700' },
    previewWrapper: { position: 'relative', marginTop: '10px' },
    maquetteImg: { maxWidth:'100%', borderRadius:'8px', border:'1px solid #e2e8f0' },
    deleteBadge: { position: 'absolute', top: '10px', right: '10px', background: '#ef4444', color: 'white', border: 'none', padding: '5px 10px', borderRadius: '5px', cursor: 'pointer', fontSize: '11px', fontWeight: 'bold' },
    deleteBadgeMini: { position: 'absolute', top: '5px', right: '5px', background: '#ef4444', color: 'white', border: 'none', borderRadius: '50%', width: '20px', height: '20px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' },
    fieldFull: { marginBottom: '15px' },
    formRow: { display: 'flex', gap: '12px', marginBottom: '12px' },
    flex1: { flex: 1 },
    labelBlue: { fontSize: '12px', fontWeight: '700', color: '#1e3a8a', marginBottom:'5px', display: 'block' },
    input: { width: '100%', padding:'10px', borderRadius:'6px', border:'1px solid #cbd5e1', fontSize:'13px', boxSizing: 'border-box' },
    inputEmphasis: { width: '100%', padding:'12px', borderRadius:'8px', border:'2px solid #0055a4', fontWeight:'700', boxSizing: 'border-box' },
    separator: { height: '1px', background: '#e2e8f0', margin: '15px 0' },
    totalBox: { background:'#0055a4', padding:'20px', borderRadius:'12px', textAlign:'right', marginTop:'20px', color: 'white' },
    textarea: { width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', minHeight: '80px', fontSize: '13px', boxSizing: 'border-box' },
    submitBtn: { width:'100%', padding:'16px', background:'#0055a4', color:'white', border:'none', borderRadius:'10px', marginTop:'20px', fontWeight:'800', cursor:'pointer', display:'flex', justifyContent:'center', alignItems:'center', gap:'12px' },
    modalOverlay: { position:'fixed', top:0, left:0, width:'100%', height:'100%', background:'rgba(0,0,0,0.85)', zIndex:2000, display:'flex', justifyContent:'center', alignItems:'center' },
    modalImg: { maxHeight:'85vh', maxWidth:'90vw', borderRadius:'10px' },
    closeBtn: { position:'absolute', top:'-40px', right:0, background:'none', border:'none', color:'white', fontSize:'24px', cursor:'pointer' }
};

const loaderStyle = { height:'100vh', display:'flex', justifyContent:'center', alignItems:'center' };

export default ExpertReportForm;