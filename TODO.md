# TODO - Correction Layout Dashboard/Sidebar

## Problème
Le Sidebar fait 280px de large avec `position: fixed`. Plusieurs dashboards qui incluent leur propre Sidebar ont un `marginLeft` incorrect, ce qui fait que le contenu se chevauche avec le Sidebar.

## Fichiers à modifier

- [ ] `src/components/EmployeDashboard.js` - marginLeft: '10px' → '280px'
- [ ] `src/components/ExpertDashboard.js` - marginLeft: '8px' → '280px'
- [ ] `src/components/MesSinistres.js` - marginLeft: '6px' → '280px'
- [ ] `src/components/DetailsSinistre.js` - marginLeft: '5px' → '280px'
- [ ] `src/components/SinistresATraiter.js` - marginLeft: '5px' → '280px'
- [ ] `src/components/GestionClients.js` - marginLeft: '1px' → '280px'
- [ ] `src/components/AdminSinistreList.js` - Supprimer marginLeft et width (géré par DashboardLayout)
- [ ] `src/components/AdminSinistreDetails.js` - Supprimer marginLeft et width (géré par DashboardLayout)
