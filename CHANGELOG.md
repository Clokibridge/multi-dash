# 📝 Changelog

## v2.1.0 (Nouvelle version)

### ✨ Nouveautés

#### 🌙 Mode Sombre
- Ajout d'un ThemeContext pour gérer le thème
- Toggle dans le header (icône Lune/Soleil)
- Classes `dark:` sur tous les composants
- Sauvegarde automatique dans localStorage
- Scrollbar personnalisée en mode sombre
- Transitions fluides

#### 📊 Dashboard Général
- Nouvel onglet "Dashboard Général"
- Stats consolidées de toutes les boutiques :
  - CA total
  - Nombre de commandes
  - Panier moyen global
  - Top boutique
- Graphique Bar Chart (CA par boutique)
- Graphique Pie Chart (Répartition des ventes)
- Top 5 boutiques avec ranking
- Navigation cliquable vers dashboards individuels
- Filtres de date pour toutes les boutiques

### 🐛 Corrections
- Fix erreur "RangeError: Invalid time value"
- Validation des dates avant utilisation de format()
- Amélioration de la gestion d'erreurs

### 🎨 Améliorations UI
- Borders ajoutées aux cartes en mode sombre
- Meilleure lisibilité globale
- Icons adaptées au thème
- Inputs adaptés au mode sombre (autofill inclus)

---

## v2.0.0

### ✨ Fonctionnalités
- Gestion multi-boutiques
- Interface de configuration
- Test de connexion
- Dashboard individuel par boutique
- Graphiques comparatifs
- Stockage localStorage

---

## v1.0.0

### ✨ Initial Release
- Dashboard simple boutique unique
- Configuration via variables d'environnement
- Graphique des ventes
- Stats de base
