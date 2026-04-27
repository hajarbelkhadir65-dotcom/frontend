import React from 'react';
import { Link } from 'react-router-dom';

const Prevention = () => {
    return (
        <div style={{ backgroundColor: '#F5F5F5' }}>
            {/* SECTION HERO */}
            <section style={heroSection}>
                <div style={heroText}>
                    <h1 style={heroTitle}>La prévention routière, c'est l'assurance d'une conduite sereine</h1>
                    <p style={heroSub}>Adoptez les bons réflexes au volant, réduisez les risques d'accident et protégez ceux qui vous sont chers. La sécurité commence par chacun de nous.</p>
                    <div style={{ display: 'flex', gap: '15px' }}>
                        <Link to="/register" style={btnWhite}>Rejoindre AutoAssure</Link>
                        <Link to="/login" style={btnOutline}>Se connecter</Link>
                    </div>
                <div style={heroImageContainer}>
                    <img src="/images/car.jpeg" alt="Prévention routière" style={imgStyle} />
                </div>
            </section>

            {/* SECTION CONSEILS PRÉVENTION */}
            <section style={sectionPadding}>
                <h2 style={centerTitle}>Nos conseils pour une conduite en toute sécurité</h2>
                <p style={centerSub}>Des gestes simples pour éviter les sinistres et garantir votre sécurité sur la route</p>

                <div style={grid3}>
                    <Card
                        title="Respectez les distances de sécurité"
                        text="Maintenez une distance d'au moins 2 secondes avec le véhicule qui vous précède pour avoir le temps de réagir en cas de freinage d'urgence."
                        svg={<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>}
                    />
                    <Card
                        title="Adaptez votre vitesse"
                        text="La vitesse est la première cause d'accidents. Respectez les limites et adaptez votre allure aux conditions de circulation et de météo."
                        svg={<circle cx="12" cy="12" r="10"></circle>}
                    />
                    <Card
                        title="Ne téléphonez pas au volant"
                        text="Le téléphone au volant multiplie par 3 le risque d'accident. Utilisez un kit mains-libres ou garez-vous pour passer vos appels."
                        svg={<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"></path>}
                    />
                    <Card
                        title="Entretenez régulièrement votre véhicule"
                        text="Vérifiez vos pneus, freins, éclairages et niveaux de fluides. Un véhicule bien entretenu est un véhicule plus sûr."
                        svg={<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"></path>}
                    />
                    <Card
                        title="Soyez vigilant par mauvais temps"
                        text="Pluie, brouillard ou nuit réduisent la visibilité. Allumez vos feux, réduisez la vitesse et augmentez les distances de sécurité."
                        svg={<path d="M20 16.2A4.5 4.5 0 0 0 17.5 8h-1.832A4.002 4.002 0 0 0 8.5 8.5a4.5 4.5 0 0 0-4.5 4.5 4.5 4.5 0 0 0 4.5 4.5h9a4.5 4.5 0 0 0 2.5-1.3z"></path>}
                    />
                    <Card
                        title="Ne conduisez jamais fatigué"
                        text="La fatigue au volant est aussi dangereuse que l'alcool. Faites une pause toutes les 2 heures et ne conduisez pas si vous êtes somnolent."
                        svg={<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>}
                    />
                </div>
            </section>

            {/* SECTION STATISTIQUES */}
            <section style={statsSection}>
                <h2 style={{ ...centerTitle, color: '#fff', marginBottom: '10px' }}>La sécurité routière en chiffres</h2>
                <p style={{ ...centerSub, color: 'rgba(255,255,255,0.85)', marginBottom: '50px' }}>Comprendre l'importance de la prévention au Maroc</p>
                <div style={statsGrid}>
                    <StatCard number="90%" text="des accidents sont dus à une erreur humaine" />
                    <StatCard number="30%" text="de réduction des accidents avec une bonne formation" />
                    <StatCard number="2s" text="de distance de sécurité peuvent sauver des vies" />
                    <StatCard number="1" text="verre d'alcool suffit à altérer vos réflexes" />
                </div>
            </section>

            {/* SECTION CHECKLIST */}
            <section style={{ ...sectionPadding, backgroundColor: '#fff' }}>
                <div style={{ maxWidth: '900px', margin: '0 auto', textAlign: 'center' }}>
                    <h2 style={{ ...centerTitle, marginBottom: '10px' }}>Votre checklist avant chaque trajet</h2>
                    <p style={{ ...centerSub, marginBottom: '40px' }}>Quelques vérifications simples pour partir l'esprit tranquille</p>
                    <div style={checklistGrid}>
                        <CheckItem text="Ceinture de sécurité bouclée" />
                        <CheckItem text="Rétroviseurs bien réglés" />
                        <CheckItem text="Pneus en bon état" />
                        <CheckItem text="Éclairages fonctionnels" />
                        <CheckItem text="Téléphone rangé ou mode conduite" />
                        <CheckItem text="Niveau de carburant suffisant" />
                        <CheckItem text="Carte grise et assurance à jour" />
                        <CheckItem text="Gilet et triangle de sécurité dans le coffre" />
                    </div>
            </section>

            {/* SECTION VIDÉOS YOUTUBE */}
            <section style={{ ...sectionPadding, backgroundColor: '#F8FAFC' }}>
                <h2 style={{ ...centerTitle, marginBottom: '10px' }}>Vidéos éducatives</h2>
                <p style={{ ...centerSub, marginBottom: '50px' }}>Apprenez les bonnes pratiques de sécurité routière avec ces vidéos</p>
                
                <div style={videoGrid}>
                    <VideoCard 
                        title="10 règles d'or de la sécurité routière" 
                        embedId="dQw4w9WgXcQ"
                    />
                    <VideoCard 
                        title="Comment réagir en cas d'accident" 
                        embedId="dQw4w9WgXcQ"
                    />
                    <VideoCard 
                        title="Les dangers du téléphone au volant" 
                        embedId="dQw4w9WgXcQ"
                    />
                </div>
            </section>

            {/* SECTION BANNIÈRE CTA */}
            <section style={blueBanner}>
                <h2 style={{ fontSize: '2rem', marginBottom: '20px' }}>En cas de sinistre, nous sommes à vos côtés</h2>
                <p style={{ marginBottom: '30px' }}>Déclarez votre sinistre en ligne en quelques minutes et suivez son avancement en temps réel.</p>
                <Link to="/login" style={btnWhite}>Déclarer un sinistre</Link>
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
                <div style={copyrightBar}>
                    © 2026 AutoAssure. Tous droits réservés.
                </div>
            </footer>
        </div>
    );
};

const Card = ({ title, text, svg }) => (
    <div style={cardStyle}>
        <div style={iconBox}>
            <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#0056A6"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
            >
                {svg}
            </svg>
        </div>
        <h3 style={{ margin: '15px 0', fontSize: '18px', color: '#333' }}>{title}</h3>
        <p style={{ color: '#666', fontSize: '14px', lineHeight: '1.5' }}>{text}</p>
    </div>
);

const StatCard = ({ number, text }) => (
    <div style={statCardStyle}>
        <div style={statNumber}>{number}</div>
        <p style={statText}>{text}</p>
    </div>
);

const CheckItem = ({ text }) => (
    <div style={checkItemStyle}>
        <div style={checkCircle}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12"></polyline>
            </svg>
        </div>
        <span style={checkText}>{text}</span>
    </div>
);

const VideoCard = ({ title, embedId }) => (
    <div style={videoCardStyle}>
        <div style={videoContainer}>
            <iframe
                width="100%"
                height="200"
                src={`https://www.youtube.com/embed/${embedId}`}
                title={title}
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                style={{ borderRadius: '10px' }}
            ></iframe>
        </div>
        <h3 style={{ margin: '15px 0 0 0', fontSize: '16px', color: '#333', textAlign: 'center' }}>{title}</h3>
    </div>
);

// STYLES
const heroSection = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: '500px',
    padding: '0 80px',
    backgroundColor: '#1E63C3',
    color: '#fff',
    gap: '60px',
    overflow: 'hidden'
};

const heroText = {
    flex: 1,
    paddingRight: '20px'
};

const heroTitle = {
    fontSize: '2.8rem',
    fontWeight: 'bold',
    lineHeight: '1.1',
    marginBottom: '20px'
};

const heroImageContainer = {
    flex: 1,
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center'
};

const heroSub = {
    fontSize: '1.1rem',
    lineHeight: '1.6',
    marginBottom: '35px',
    opacity: '0.9',
    maxWidth: '500px'
};

const imgStyle = {
    width: '100%',
    maxHeight: '380px',
    objectFit: 'cover',
    borderRadius: '15px',
    boxShadow: '0 20px 40px rgba(0,0,0,0.3)'
};

const btnWhite = {
    padding: '12px 30px',
    backgroundColor: '#fff',
    color: '#1E63C3',
    borderRadius: '6px',
    textDecoration: 'none',
    fontWeight: '600'
};

const btnOutline = {
    padding: '12px 30px',
    border: '1.5px solid #fff',
    color: '#fff',
    borderRadius: '6px',
    textDecoration: 'none'
};

const sectionPadding = { padding: '80px' };
const centerTitle = { textAlign: 'center', fontSize: '2.5rem', color: '#333' };
const centerSub = { textAlign: 'center', color: '#777', marginBottom: '50px' };

const grid3 = {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '30px',
    maxWidth: '1100px',
    margin: '0 auto'
};

const cardStyle = {
    backgroundColor: '#fff',
    padding: '30px',
    borderRadius: '15px',
    textAlign: 'left',
    boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
    transition: 'transform 0.3s'
};

const iconBox = {
    width: '45px',
    height: '45px',
    backgroundColor: '#E8F1FF',
    borderRadius: '10px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
};

const statsSection = {
    backgroundColor: '#1E63C3',
    color: '#fff',
    padding: '80px 20px'
};

const statsGrid = {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, 1fr)',
    gap: '30px',
    maxWidth: '1100px',
    margin: '0 auto'
};

const statCardStyle = {
    backgroundColor: 'rgba(255,255,255,0.1)',
    padding: '30px',
    borderRadius: '15px',
    textAlign: 'center',
    backdropFilter: 'blur(10px)'
};

const statNumber = {
    fontSize: '2.5rem',
    fontWeight: 'bold',
    marginBottom: '10px',
    color: '#fff'
};

const statText = {
    fontSize: '14px',
    color: 'rgba(255,255,255,0.9)',
    lineHeight: '1.5'
};

const checklistGrid = {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: '20px',
    textAlign: 'left'
};

const checkItemStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: '15px',
    padding: '15px 20px',
    backgroundColor: '#F8FAFC',
    borderRadius: '10px',
    border: '1px solid #E2E8F0'
};

const checkCircle = {
    width: '28px',
    height: '28px',
    borderRadius: '50%',
    backgroundColor: '#0056A6',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0
};

const checkText = {
    fontSize: '15px',
    color: '#333'
};

const videoGrid = {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '30px',
    maxWidth: '1100px',
    margin: '0 auto'
};

const videoCardStyle = {
    backgroundColor: '#fff',
    borderRadius: '15px',
    overflow: 'hidden',
    boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
    padding: '15px'
};

const videoContainer = {
    position: 'relative',
    paddingBottom: '56.25%',
    height: 0,
    overflow: 'hidden',
    borderRadius: '10px'
};

const blueBanner = {
    backgroundColor: '#0056A6',
    color: '#fff',
    textAlign: 'center',
    padding: '80px 20px',
    margin: '20px 2px'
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
    borderTop: '1px solid rgba(255,255,255,0.1)',
    paddingTop: '20px',
    marginTop: '20px',
    textAlign: 'center',
    fontSize: '14px',
    color: '#E0E0E0'
};

export default function Footer() {
    return (
        <footer style={footerStyle}>
            <div style={footerGrid}>
                <div style={footerColumn}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
                        <img
                            src="/images/logo.png"
                            alt="Logo"
                            style={{ height: '40px' }}
                        />
                        <span style={{ fontSize: '20px', fontWeight: 'bold', color: '#fff' }}>Chronos</span>
                    </div>
                    <p style={footerText}>
                        Advanced Lua/Luau deobfuscation and analysis platform.
                    </p>
                </div>
                <div style={footerColumn}>
                    <h4 style={footerTitle}>Navigation</h4>
                    <ul style={footerList}>
                        <li><a href="/" style={footerLink}>Home</a></li>
                        <li><a href="/features" style={footerLink}>Features</a></li>
                        <li><a href="/pricing" style={footerLink}>Pricing</a></li>
                        <li><a href="/docs" style={footerLink}>Documentation</a></li>
                    </ul>
                </div>
                <div style={footerColumn}>
                    <h4 style={footerTitle}>Services</h4>
                    <ul style={footerList}>
                        <li><a href="/deobfuscate" style={footerLink}>Deobfuscate</a></li>
                        <li><a href="/analyze" style={footerLink}>Analyze</a></li>
                        <li><a href="/api" style={footerLink}>API</a></li>
                        <li><a href="/status" style={footerLink}>Status</a></li>
                    </ul>
                </div>
                <div style={footerColumn}>
                    <h4 style={footerTitle}>Contact</h4>
                    <div style={contactItem}>
                        <span>📧</span>
                        <span>support@chronos.dev</span>
                    </div>
                    <div style={contactItem}>
                        <span>💬</span>
                        <span>Discord: chronos.dev</span>
                    </div>
            </div>
            <div style={copyrightBar}>
                © 2026 Chronos. All rights reserved.
            </div>
        </footer>
    );
