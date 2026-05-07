# 🎩 Dîner Gala AETEMP 2025/2026 — Système de Réservation

Application web complète pour la gestion des réservations du Dîner Gala AETEMP.

---

## ✨ Fonctionnalités

- **Landing page** luxueuse noire et dorée
- **Formulaire de réservation** en 2 étapes avec validation
- **Attribution automatique** des tables et sièges (15 tables × 10 sièges = 150 places)
- **Anti-doublon** atomique via PostgreSQL (zéro conflit même en simultané)
- **Compteur de places** en temps réel (Supabase Realtime)
- **Ticket premium** avec QR code, design luxe, imprimable
- **Dashboard admin** sécurisé (login, statuts, export CSV)

---

## 🚀 Démarrage rapide

### 1. Cloner & installer

```bash
npm install
```

### 2. Configurer Supabase

1. Créez un projet sur [supabase.com](https://supabase.com)
2. Dans **SQL Editor**, exécutez le fichier `supabase-setup.sql` en entier
3. Copiez `.env.example` → `.env` et remplissez :

```env
VITE_SUPABASE_URL=https://VOTRE-PROJET.supabase.co
VITE_SUPABASE_ANON_KEY=votre-clé-anon
```

### 3. Créer le compte admin

Dans **Supabase → Authentication → Users**, créez un utilisateur :
- Email : `admin@aetemp-fes.ma` (ou ce que vous voulez)
- Password : votre mot de passe sécurisé

### 4. Lancer en développement

```bash
npm run dev
```

### 5. Build pour production

```bash
npm run build
```

---

## 🌐 Déploiement Netlify

1. Poussez sur GitHub
2. Sur [netlify.com](https://netlify.com), importez le dépôt
3. Build command : `npm run build`
4. Publish directory : `dist`
5. Dans **Environment variables**, ajoutez vos clés Supabase

Le fichier `netlify.toml` gère automatiquement le routing SPA.

---

## 📁 Structure du projet

```
gala-app/
├── src/
│   ├── lib/
│   │   └── supabase.js        # Client Supabase + fonctions DB
│   ├── components/
│   │   ├── Navbar.jsx         # Navigation
│   │   ├── SeatCounter.jsx    # Compteur temps réel
│   │   └── Ticket.jsx         # Ticket avec QR code
│   ├── pages/
│   │   ├── HomePage.jsx       # Landing page
│   │   ├── ReservationPage.jsx # Formulaire réservation
│   │   ├── TicketPage.jsx     # Affichage ticket
│   │   ├── AdminLoginPage.jsx # Login admin
│   │   └── AdminDashboard.jsx # Dashboard admin
│   ├── styles/
│   │   └── globals.css        # Thème noir & or
│   ├── App.jsx                # Router principal
│   └── main.jsx               # Point d'entrée
├── supabase-setup.sql         # Script SQL complet
├── netlify.toml               # Config Netlify
├── .env.example               # Template variables d'environnement
└── package.json
```

---

## 🗄️ Base de données

### Table `reservations`

| Colonne | Type | Description |
|---------|------|-------------|
| `id` | UUID | Identifiant unique |
| `ticket_id` | TEXT | Référence ticket (ex: GALA-2026-AB1CD2) |
| `full_name` | TEXT | Nom complet |
| `email` | TEXT | Email |
| `whatsapp` | TEXT | Numéro WhatsApp |
| `ticket_type` | ENUM | standard / couple / table |
| `ticket_price` | INT | Montant en MAD |
| `payment_method` | ENUM | cash / transfer |
| `table_number` | INT | 1-15 |
| `seat_number` | INT | 1-10 |
| `status` | ENUM | pending / confirmed / cancelled |
| `created_at` | TIMESTAMP | Date de création |

### Fonction atomique

`create_reservation_atomic()` — Fonction PostgreSQL qui :
1. Verrouille la table
2. Trouve le premier siège libre
3. Crée la réservation
4. Retourne les données complètes

→ **Zéro risque de double réservation**, même avec des centaines d'utilisateurs simultanés.

---

## 🛣️ Routes

| URL | Description |
|-----|-------------|
| `/` | Landing page |
| `/reservation` | Formulaire de réservation |
| `/ticket/:id` | Affichage du ticket |
| `/admin` | Login admin |
| `/admin/dashboard` | Dashboard admin |

---

## 🎨 Design

- **Couleurs** : Noir profond (#080808) + Or (#C9A84C)
- **Typographies** : Cinzel (display) · Cormorant Garamond (serif) · Montserrat (body)
- **Inspiré** de l'affiche officielle du Gala AETEMP 2025/2026

---

## 📞 Contact

Réservation : +212 7 07 90 56 67 / +212 6 50 74 18 83  
Instagram / Facebook : @AETEM_FÈS
