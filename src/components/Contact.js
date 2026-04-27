import React, { useState } from 'react';
import { Link } from 'react-router-dom';

const Contact = () => {
    const [formData, setFormData] = useState({
        nom: '',
        email: '',
        sujet: '',
        message: ''
    });

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        alert('Merci pour votre message ! Nous vous répondrons dans les plus brefs délais.');
        setFormData({ nom: '', email: '', sujet: '', message: '' });
    };

    return (
        <div style={{ backgroundColor: '#F5F5F5' }}>
            {/* SECTION HERO */}
            <section style={heroSection}>
                <div style={heroText}>
                    <h1 style={heroTitle}>Contactez-nous</h1>
                    <p style={heroSub}>Une question, une suggestion ou besoin d'assistance ? Notre équipe est à votre écoute pour vous accompagner.</p>
                </div>
            </section>

            {/* SECTION CONTACT */}
            <section style={{ ...sectionPadding, paddingTop: '60px', paddingBottom: '60px' }}>
                <div style={contactGrid}>
                    {/* FORMULAIRE */}
                    <div style={formContainer}>
                        <h2 style={{ fontSize: '1.8rem', color: '#333', marginBottom: '10px' }}>Envoyez-nous un message</h2>
                        <p style={{ color: '#777', marginBottom: '30px' }}>Remplissez le formulaire ci-dessous et nous vous répondrons dans les 24 heures.</p>
                        
                        <form onSubmit={handleSubmit}>
                            <div style={formRow}>
                                <div style={formGroup}>
                                    <label style={labelStyle}>Nom complet</label>
                                    <input
                                        type="text"
                                        name="nom"
                                        value={formData.nom}
                                        onChange={handleChange}
                                        placeholder="Votre nom"
                                        required
                                        style={inputStyle}
                                    />
                                </div>
                                <div style={formGroup}>
                                    <label style={labelStyle}>Email</label>
                                    <input
                                        type="email"
                                        name="email"
                                        value={formData.email}
                                        onChange={handleChange}
                                        placeholder="votre@email.com"
                                        required
                                        style={inputStyle}
                                    />
                                </div>
                            </div>
                            
                            <div style={formGroup}>
                                <label style={labelStyle}>Sujet</label>
                                <select
                                    name="sujet"
                                    value={formData.sujet}
                                    onChange={handleChange}
                                    required
                                    style={inputStyle}
                                >
                                    <option value="" disabled>Sélectionnez un sujet</option>
                                    <option value="sinistre">Déclaration de sinistre</option>
                                    <option value="information">Demande d'information</option>
                                    <option value="assistance">Assistance technique</option>
                                    <option value="reclamation">Réclamation</option>
                                    <option value="autre">Autre</option>
                                </select>
                            </div>
                            
                            <div style={formGroup}>
                                <label style={labelStyle}>Message</label>
                                <textarea
                                    name="message"
                                    value={formData.message}
                                    onChange={handleChange}
                                    placeholder="Décrivez votre demande..."
                                    rows="5"
                                    required
                                    style={{ ...inputStyle, resize: 'vertical' }}
                                ></textarea>
                            </div>
                            
                            <button type="submit" style={submitBtn}>
                                Envoyer le message
                            </button>
                        </form>
                    </div>

                    {/* INFOS CONTACT */}
                    <div style={infoContainer}>
                        <h3 style={{ fontSize: '1.5rem', color: '#333', marginBottom: '25px' }}>Nos coordonnées</h3>
                        
                        <div style={infoCard}>
                            <div style={infoIconBox}>
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0056A6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
                                    <polyline points="22,6 12,13 2,6"></polyline>
                                </svg>
                            </div>
                            <div>
                                <h4 style={{ margin: '0 0 5px 0', color: '#333' }}>Email</h4>
                                <p style={{ margin: 0, color: '#666', fontSize: '14px' }}>contact@autoassure.ma</p>
                            </div>
                        </div>

                        <div style={infoCard}>
                            <div style={infoIconBox}>
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0056A6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"></path>
                                </svg>
                            </div>
                            <div>
                                <h4 style={{ margin: '0 0 5px 0', color: '#333' }}>Téléphone</h4>
                                <p style={{ margin: 0, color: '#666', fontSize: '14px' }}>+212 5XX-XXXXXX</p>
                            </div>
                        </div>

                        <div style={infoCard}>
                            <div style={infoIconBox}>
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0056A6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                                    <circle cx="12" cy="10" r="3"></circle>
                                </svg>
                            </div>
                            <div>
                                <h4 style={{ margin: '0 0 5px 0', color: '#333' }}>Adresse</h4>
                                <p style={{ margin: 0, color: '#666', fontSize: '14px' }}>Casablanca, Maroc</p>
                            </div>
                        </div>

                        <div style={infoCard}>
                            <div style={infoIconBox}>
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0056A6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <circle cx="12" cy="12" r="10"></circle>
                                    <polyline points="12 6 12 12 16 14"></polyline>
                                </svg>
                            </div>
                            <div>
                                <h4 style={{ margin: '0 0 5px 0', color: '#333' }}>Horaires</h4>
                                <p style={{ margin: 0, color: '#666', fontSize: '14px' }}>Lun - Ven: 8h30 - 18h00</p>
                            </div>
                        </div>

                        <div style={mapPlaceholder}>
                            <p style={{ color: '#999', fontSize: '14px', margin: 0 }}>🗺️ Carte interactive - Casablanca, Maroc</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* FOOTER */}
            <footer style={footerStyle}>
                <div style={footerGrid}>
                    <div style={footerColumn}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
                            <img
                                src="/images/logo.png"
                                alt="Logo"
                                style={{
                                    height: '45px',
                                    width: 'auto',
                                    borderRadius: '5px',
                                    display: 'block'
                                }}
                            />
                        </div>
                        <p style={footerText}>
                            Plateforme digitale de gestion et suivi des sinistres automobiles au Maroc.
                        </p>
                    </div>
                    <div style={footerColumn}>
                        <h4 style={footerTitle}>Navigation</h4>
                        <ul style={footerList}>
                            <li><Link to="/" style={footerLink}>Accueil</Link></li>
                            <li><Link to="/prevention" style={footerLink}>Prévention</Link></li>
                            <li><Link to="/contact" style={footerLink}>Contact</Link></li>
                        </ul>
                    </div>
                    <div style={footerColumn}>
                        <h4 style={footerTitle}>Services</h4>
                        <ul style={footerList}>
                            <li>Déclaration de sinistre</li>
                            <li>Suivi en ligne</li>
                            <li>Gestion des documents</li>
                            <li>Notifications automatiques</li>
                        </ul>
                    </div>
                    <div style={footerColumn}>
                        <h4 style={footerTitle}>Contact</h4>
                        <ul style={footerList}>
                            <li style={contactItem}>📧 contact@autoassure.ma</li>
                            <li style={contactItem}>📞 +212 5XX-XXXXXX</li>
                            <li style={contactItem}>📍 Casablanca, Maroc</li>
                        </ul>
                    </div>
                </div>
                <div style={copyrightBar}>
                    © 2026 AutoAssure. Tous droits réservés.
                </div>
            </footer>
        </div>
    );
};

// STYLES
const heroSection = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '300px',
    padding: '0 80px',
    backgroundColor: '#1E63C3',
    color: '#fff',
    textAlign: 'center'
};

const heroText = {
    maxWidth: '700px'
};

const heroTitle = {
    fontSize: '2.8rem',
    fontWeight: 'bold',
    lineHeight: '1.1',
    marginBottom: '20px'
};

const heroSub = {
    fontSize: '1.1rem',
    lineHeight: '1.6',
    opacity: '0.9'
};

const sectionPadding = { padding: '80px' };

const contactGrid = {
    display: 'grid',
    gridTemplateColumns: '1.5fr 1fr',
    gap: '50px',
    maxWidth: '1100px',
    margin: '0 auto',
    alignItems: 'start'
};

const formContainer = {
    backgroundColor: '#fff',
    padding: '40px',
    borderRadius: '15px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.05)'
};

const infoContainer = {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px'
};

const formRow = {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '20px'
};

const formGroup = {
    marginBottom: '20px'
};

const labelStyle = {
    display: 'block',
    marginBottom: '8px',
    color: '#333',
    fontSize: '14px',
    fontWeight: '500'
};

const inputStyle = {
    width: '100%',
    padding: '12px 15px',
    borderRadius: '8px',
    border: '1px solid #E2E8F0',
    fontSize: '14px',
    color: '#333',
    backgroundColor: '#F8FAFC',
    boxSizing: 'border-box',
    outline: 'none',
    transition: 'border-color 0.3s'
};

const submitBtn = {
    width: '100%',
    padding: '14px',
    backgroundColor: '#0056A6',
    color: '#fff',
    border: 'none',
    borderRadius: '8px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'background-color 0.3s'
};

const infoCard = {
    display: 'flex',
    alignItems: 'center',
    gap: '15px',
    padding: '20px',
    backgroundColor: '#fff',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
};

const infoIconBox = {
    width: '45px',
    height: '45px',
    backgroundColor: '#E8F1FF',
    borderRadius: '10px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0
};

const mapPlaceholder = {
    height: '180px',
    backgroundColor: '#E8F1FF',
    borderRadius: '12px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: '10px',
    border: '2px dashed #B0C4DE'
};

const footerStyle = {
    backgroundColor: '#0056A6',
    color: '#fff',
    padding: '60px 80px 20px 80px',
    fontFamily: 'Arial, sans-serif'
};

const footerGrid = {
    display: 'grid',
    gridTemplateColumns: '1.5fr 1fr 1fr 1.5fr',
    gap: '40px',
    marginBottom: '50px'
};

const footerColumn = {
    display: 'flex',
    flexDirection: 'column'
};

const footerTitle = {
    fontSize: '18px',
    fontWeight: 'bold',
    marginBottom: '25px',
    color: '#fff'
};

const footerText = {
    fontSize: '14px',
    lineHeight: '1.6',
    color: '#E0E0E0',
    maxWidth: '250px'
};

const footerList = {
    listStyle: 'none',
    padding: 0,
    margin: 0,
    fontSize: '14px',
    color: '#E0E0E0',
    lineHeight: '2.5'
};

const footerLink = {
    color: '#E0E0E0',
    textDecoration: 'none',
    transition: '0.3s'
};

const contactItem = {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    marginBottom: '10px'
};

const copyrightBar = {
    borderTop: '1px solid rgba(255, 255, 255, 0.1)',
    paddingTop: '20px',
    textAlign: 'center',
    fontSize: '13px',
    color: '#B0B0B0'
};

export default Contact;

