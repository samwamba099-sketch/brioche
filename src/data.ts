import { Plat, Commande, Reservation, Testimonial } from './types';

export const INITIAL_PLATS: Plat[] = [
  {
    id: 1,
    nom: "Foie Gras Poêlé",
    description: "Chutney de figues de Solliès aux épices douces, infusion de porto rouge, brioche feuilletée croustillante.",
    prix: 48,
    categorie: "Entrée",
    image: "https://images.pexels.com/photos/4147875/pexels-photo-4147875.jpeg?auto=compress&cs=tinysrgb&w=600"
  },
  {
    id: 2,
    nom: "Saint-Jacques d'Erquy",
    description: "Saint-Jacques snackées à la nacre, fine mousseline de chou-fleur fumé, éclats de caviar Osciètre sauvage.",
    prix: 52,
    categorie: "Entrée",
    image: "https://images.pexels.com/photos/566345/pexels-photo-566345.jpeg?auto=compress&cs=tinysrgb&w=600"
  },
  {
    id: 3,
    nom: "Homard Bleu de Bretagne",
    description: "Homard rôti au beurre demi-sel, émulsion aérienne de coquillages au combava, légumes de saison confits.",
    prix: 78,
    categorie: "Plat",
    image: "https://images.pexels.com/photos/725991/pexels-photo-725991.jpeg?auto=compress&cs=tinysrgb&w=600"
  },
  {
    id: 4,
    nom: "Risotto à la Truffe Noire",
    description: "Riz Acquerello crémeux, fines lamelles de truffe noire Melanosporum, tuile de parmesan Reggiano affiné 36 mois.",
    prix: 62,
    categorie: "Plat",
    image: "https://images.pexels.com/photos/1437267/pexels-photo-1437267.jpeg?auto=compress&cs=tinysrgb&w=600"
  },
  {
    id: 5,
    nom: "Soufflé au Grand Marnier",
    description: "Soufflé signature minute, cœur coulant d'orange amère, glace onctueuse à la vanille de Bourbon.",
    prix: 28,
    categorie: "Dessert",
    image: "https://images.pexels.com/photos/3026804/pexels-photo-3026804.jpeg?auto=compress&cs=tinysrgb&w=600"
  },
  {
    id: 6,
    nom: "Millefeuille Arabesque",
    description: "Pâte feuilletée inversée caramélisée, crème diplomate parfumée à la gousse de vanille de Madagascar, coulis de caramel.",
    prix: 26,
    categorie: "Dessert",
    image: "https://images.pexels.com/photos/1854652/pexels-photo-1854652.jpeg?auto=compress&cs=tinysrgb&w=600"
  }
];

export const INITIAL_RESERVATIONS: Reservation[] = [
  {
    id: 9801,
    clientId: 1,
    clientNom: "Sophie Martin",
    clientEmail: "sophie.m@luxe.fr",
    clientTelephone: "+33 6 12 34 56 78",
    date: "2026-06-12",
    heure: "20:00",
    personnes: 2,
    occasion: "Romantique",
    notes: "Table discrète près de la verrière si possible.",
    status: "Confirmée"
  },
  {
    id: 9802,
    clientId: 2,
    clientNom: "Lucas Bernard",
    clientEmail: "lucas.bernard@corporate.com",
    clientTelephone: "+33 7 89 45 12 30",
    date: "2026-06-15",
    heure: "19:30",
    personnes: 4,
    occasion: "Affaires",
    notes: "Besoin de calme, discussion importante.",
    status: "En attente"
  }
];

export const INITIAL_COMMANDES: Commande[] = [
  {
    id: 1042,
    clientId: 1,
    clientNom: "Sophie Martin",
    clientEmail: "sophie.m@luxe.fr",
    clientTelephone: "+33 6 12 34 56 78",
    clientAdresse: "15 Rue de la Paix, 75002 Paris",
    date: "2026-05-24",
    total: 126,
    status: "Livrée",
    items: [
      { platId: 1, nom: "Foie Gras Poêlé", qty: 2, prix: 48 },
      { platId: 5, nom: "Soufflé au Grand Marnier", qty: 1, prix: 28 }
    ]
  },
  {
    id: 1043,
    clientId: 2,
    clientNom: "Lucas Bernard",
    clientEmail: "lucas.bernard@corporate.com",
    clientTelephone: "+33 7 89 45 12 30",
    clientAdresse: "42 Avenue Montaigne, 75008 Paris",
    date: "2026-05-24",
    total: 104,
    status: "En préparation",
    items: [
      { platId: 3, nom: "Homard Bleu de Bretagne", qty: 1, prix: 78 },
      { platId: 6, nom: "Millefeuille Arabesque", qty: 1, prix: 26 }
    ]
  }
];

export const INITIAL_TESTIMONIALS: Testimonial[] = [
  {
    id: 1,
    auteur: "Claire Lefebvre",
    note: 5,
    texte: "Une expérience gastronomique qui transcende l'entendement. Le service est d'une précision absolue et les saveurs sont d'une profondeur mémorable.",
    date: "2026-05-18",
    avatarColor: "bg-amber-600"
  },
  {
    id: 2,
    auteur: "Marc Dubois",
    note: 5,
    texte: "La quintessence de la gastronomie française. Chaque création est une sculpture délicate, une osmose parfaite de textures et de notes aromatiques rares.",
    date: "2026-05-14",
    avatarColor: "bg-red-800"
  },
  {
    id: 3,
    auteur: "Isabelle Moreau",
    note: 5,
    texte: "Un moment hors du temps. La verrière, l'accord mets-vins, l'accueil sincère du Chef Alexandre... L'excellence à l'état pur à Paris.",
    date: "2026-05-02",
    avatarColor: "bg-yellow-700"
  }
];
