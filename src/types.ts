export interface Plat {
  id: number;
  nom: string;
  description: string;
  prix: number;
  categorie: 'Entrée' | 'Plat' | 'Dessert';
  image: string;
}

export interface Client {
  id: number;
  nom: string;
  email: string;
  telephone: string;
  adresse: string;
  dateInscription: string;
}

export interface CommandeItem {
  platId: number;
  nom: string; // Pour affichage plus simple
  qty: number;
  prix: number;
}

export interface Commande {
  id: number;
  clientId: number;
  clientNom: string;
  clientEmail: string;
  clientTelephone: string;
  clientAdresse: string;
  date: string;
  total: number;
  status: 'En préparation' | 'Emballage' | 'En route' | 'Livrée';
  items: CommandeItem[];
}

export interface Reservation {
  id: number;
  clientId: number;
  clientNom: string;
  clientEmail: string;
  clientTelephone: string;
  date: string;
  heure: string;
  personnes: number;
  occasion: 'Anniversaire' | 'Romantique' | 'Affaires' | 'Autre' | '';
  notes: string;
  status: 'Confirmée' | 'En attente' | 'Annulée';
}

export interface Testimonial {
  id: number;
  auteur: string;
  note: number;
  texte: string;
  date: string;
  avatarColor: string;
}
