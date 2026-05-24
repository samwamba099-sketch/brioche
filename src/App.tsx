import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Star, ShoppingBag, Calendar, Trash2, Plus, Minus, Check, 
  CheckCircle, Eye, ShieldAlert, ArrowLeft, Clock, Sparkles, 
  Menu, X, Phone, Mail, MapPin, Award, ChevronRight, LayoutDashboard,
  Utensils, MessageSquare, Users
} from 'lucide-react';
import { Plat, Commande, Reservation, Testimonial, CommandeItem } from './types';
import { INITIAL_PLATS, INITIAL_COMMANDES, INITIAL_RESERVATIONS, INITIAL_TESTIMONIALS } from './data';

export default function App() {
  // --- ÉTAT GLOBAL PERSISTÉ ---
  const [plats, setPlats] = useState<Plat[]>(() => {
    const saved = localStorage.getItem('lessence_plats');
    return saved ? JSON.parse(saved) : INITIAL_PLATS;
  });

  const [commandes, setCommandes] = useState<Commande[]>(() => {
    const saved = localStorage.getItem('lessence_commandes');
    return saved ? JSON.parse(saved) : INITIAL_COMMANDES;
  });

  const [reservations, setReservations] = useState<Reservation[]>(() => {
    const saved = localStorage.getItem('lessence_reservations');
    return saved ? JSON.parse(saved) : INITIAL_RESERVATIONS;
  });

  const [testimonials, setTestimonials] = useState<Testimonial[]>(() => {
    const saved = localStorage.getItem('lessence_testimonials');
    return saved ? JSON.parse(saved) : INITIAL_TESTIMONIALS;
  });

  const [cart, setCart] = useState<{ plat: Plat; qty: number }[]>([]);

  // Sauvée des états
  useEffect(() => {
    localStorage.setItem('lessence_plats', JSON.stringify(plats));
  }, [plats]);

  useEffect(() => {
    localStorage.setItem('lessence_commandes', JSON.stringify(commandes));
  }, [commandes]);

  useEffect(() => {
    localStorage.setItem('lessence_reservations', JSON.stringify(reservations));
  }, [reservations]);

  useEffect(() => {
    localStorage.setItem('lessence_testimonials', JSON.stringify(testimonials));
  }, [testimonials]);

  // --- NAVIGATION ET APPARENCE ---
  const [view, setView] = useState<'site' | 'admin'>('site');
  const [adminSection, setAdminSection] = useState<'dashboard' | 'plats' | 'commandes' | 'reservations' | 'clients' | 'testimonials'>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<'Tous' | 'Entrée' | 'Plat' | 'Dessert'>('Tous');

  // --- FORMULAIRES ET ÉTAPES ---
  // Réservation
  const [resStep, setResStep] = useState(1);
  const [resData, setResData] = useState({
    date: '',
    heure: '',
    personnes: 2,
    occasion: '' as Reservation['occasion'],
    notes: '',
    nom: '',
    email: '',
    telephone: ''
  });

  // Commande (Livraison)
  const [orderStep, setOrderStep] = useState(1);
  const [orderData, setOrderData] = useState({
    nom: '',
    email: '',
    telephone: '',
    adresse: ''
  });

  // Témoignage
  const [testiStep, setTestiStep] = useState(1);
  const [testiData, setTestiData] = useState({
    auteur: '',
    note: 5,
    texte: ''
  });

  // --- POPUPS & MODALS ---
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'info' | 'error' } | null>(null);
  const [trackingOrderId, setTrackingOrderId] = useState<number | null>(null);
  const [selectedAdminOrder, setSelectedAdminOrder] = useState<Commande | null>(null);
  const [isPlatModalOpen, setIsPlatModalOpen] = useState(false);
  const [editingPlat, setEditingPlat] = useState<Plat | null>(null);

  // --- NOTIFICATION TOAST ---
  const showToast = (message: string, type: 'success' | 'info' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  // --- LOGIQUE PANIER ---
  const addToCart = (plat: Plat) => {
    setCart(prev => {
      const idx = prev.findIndex(item => item.plat.id === plat.id);
      if (idx > -1) {
        const updated = [...prev];
        updated[idx].qty += 1;
        return updated;
      }
      return [...prev, { plat, qty: 1 }];
    });
    showToast(`✨ ${plat.nom} ajouté à votre sélection d'exception.`);
  };

  const updateCartQty = (platId: number, delta: number) => {
    setCart(prev => {
      return prev.map(item => {
        if (item.plat.id === platId) {
          const newQty = item.qty + delta;
          return { ...item, qty: newQty };
        }
        return item;
      }).filter(item => item.qty > 0);
    });
  };

  const removeFromCart = (platId: number) => {
    setCart(prev => prev.filter(item => item.plat.id !== platId));
    showToast(`Sélection retirée.`, 'info');
  };

  const cartTotal = cart.reduce((acc, curr) => acc + (curr.plat.prix * curr.qty), 0);

  // --- CHRONOLOGIE COMMANDE ---
  const handleOrderSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (orderStep === 1) {
      setOrderStep(2);
    }
  };

  const confirmCommande = () => {
    const newId = Math.max(...commandes.map(c => c.id), 1000) + 1;
    const items: CommandeItem[] = cart.map(item => ({
      platId: item.plat.id,
      nom: item.plat.nom,
      qty: item.qty,
      prix: item.plat.prix
    }));

    const newCommande: Commande = {
      id: newId,
      clientId: Date.now(), // ID client temporaire
      clientNom: orderData.nom,
      clientEmail: orderData.email,
      clientTelephone: orderData.telephone,
      clientAdresse: orderData.adresse,
      date: new Date().toISOString().split('T')[0],
      total: cartTotal,
      status: 'En préparation',
      items: items
    };

    setCommandes(prev => [newCommande, ...prev]);
    setCart([]);
    setOrderStep(3);
    setTrackingOrderId(newId);
    showToast(`✅ Commande #${newId} validée en cuisine impériale !`);
  };

  // --- RECHERCHE DE STATUT SUIVI INTERACTIF ---
  const activeTrackingOrder = commandes.find(c => c.id === (trackingOrderId || (commandes.length > 0 ? commandes[0].id : null)));

  // --- CHRONOLOGIE RÉSERVATION ---
  const handleResStep1Submit = (e: React.FormEvent) => {
    e.preventDefault();
    setResStep(2);
  };

  const handleResStep2Submit = (e: React.FormEvent) => {
    e.preventDefault();
    setResStep(3);
  };

  const confirmReservation = () => {
    const newId = Math.max(...reservations.map(r => r.id), 9000) + 1;
    const newRes: Reservation = {
      id: newId,
      clientId: Date.now(),
      clientNom: resData.nom,
      clientEmail: resData.email,
      clientTelephone: resData.telephone,
      date: resData.date,
      heure: resData.heure,
      personnes: Number(resData.personnes),
      occasion: resData.occasion,
      notes: resData.notes,
      status: 'Confirmée'
    };

    setReservations(prev => [newRes, ...prev]);
    setResStep(4);
    showToast(`✨ Votre table royale est réservée pour le ${resData.date}.`);
  };

  const resetReservationForm = () => {
    setResData({
      date: '',
      heure: '',
      personnes: 2,
      occasion: '',
      notes: '',
      nom: '',
      email: '',
      telephone: ''
    });
    setResStep(1);
  };

  // --- ENREGISTRER AVIS ---
  const submitTestimonial = () => {
    if (!testiData.auteur.trim() || !testiData.texte.trim()) {
      showToast('Veuillez remplir tous les champs requis.', 'error');
      return;
    }
    const colors = ['bg-amber-600', 'bg-red-800', 'bg-yellow-700', 'bg-stone-700', 'bg-emerald-800'];
    const randomColor = colors[Math.floor(Math.random() * colors.length)];
    const newTest: Testimonial = {
      id: Date.now(),
      auteur: testiData.auteur,
      note: testiData.note,
      texte: testiData.texte,
      date: new Date().toISOString().split('T')[0],
      avatarColor: randomColor
    };

    setTestimonials(prev => [newTest, ...prev]);
    setTestiStep(3);
    showToast('✨ Merci pour votre précieux avis !');
  };

  const resetTestimonialForm = () => {
    setTestiData({ auteur: '', note: 5, texte: '' });
    setTestiStep(1);
  };

  // --- ADMIN ACTIONS (CRUD & STATS) ---
  const totalRevenue = commandes.reduce((sum, c) => sum + (c.status === 'Livrée' ? c.total : c.total * 0.9), 0); // simulation
  const uniqueClients = Array.from(new Set([
    ...commandes.map(c => c.clientEmail),
    ...reservations.map(r => r.clientEmail)
  ])).length;

  const handleDeletePlat = (id: number) => {
    if (confirm('Faut-il retirer ce plat de la carte signature ?')) {
      setPlats(prev => prev.filter(p => p.id !== id));
      showToast('Plat retiré de la carte.', 'info');
    }
  };

  const handleEditOrCreatePlat = (plat: Plat | null) => {
    if (plat) {
      setEditingPlat(plat);
    } else {
      setEditingPlat({
        id: 0,
        nom: '',
        description: '',
        prix: 30,
        categorie: 'Plat',
        image: 'https://images.pexels.com/photos/958545/pexels-photo-958545.jpeg?auto=compress&cs=tinysrgb&w=600'
      });
    }
    setIsPlatModalOpen(true);
  };

  const savePlat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPlat) return;

    if (editingPlat.id === 0) {
      const newId = Math.max(...plats.map(p => p.id), 0) + 1;
      setPlats(prev => [...prev, { ...editingPlat, id: newId }]);
      showToast('✨ Nouvelle œuvre culinaire ajoutée.');
    } else {
      setPlats(prev => prev.map(p => p.id === editingPlat.id ? editingPlat : p));
      showToast('Création mise à jour.');
    }
    setIsPlatModalOpen(false);
    setEditingPlat(null);
  };

  const updateCommandeStatus = (id: number, status: Commande['status']) => {
    setCommandes(prev => prev.map(c => c.id === id ? { ...c, status } : c));
    showToast(`Commande #${id} : passage au statut ${status}.`, 'info');
  };

  const updateReservationStatus = (id: number, status: Reservation['status']) => {
    setReservations(prev => prev.map(r => r.id === id ? { ...r, status } : r));
    showToast(`Réservation #${id} mise à jour.`, 'info');
  };

  const handleDeleteReservation = (id: number) => {
    if (confirm('Souhaitez-vous supprimer cette réservation ?')) {
      setReservations(prev => prev.filter(r => r.id !== id));
      showToast('Réservation supprimée.', 'info');
    }
  };

  const handleDeleteCommande = (id: number) => {
    if (confirm('Supprimer cette commande des registres ?')) {
      setCommandes(prev => prev.filter(c => c.id !== id));
      showToast('Commande archivée et supprimée.', 'info');
    }
  };

  const handleDeleteTestimonial = (id: number) => {
    if (confirm('Retirer cet avis du site public ?')) {
      setTestimonials(prev => prev.filter(t => t.id !== id));
      showToast('Avis supprimé.', 'info');
    }
  };

  const filteredPlats = categoryFilter === 'Tous' 
    ? plats 
    : plats.filter(p => p.categorie === categoryFilter);

  return (
    <div className="min-h-screen bg-luxury-black text-luxury-cream selection:bg-gold-400 selection:text-luxury-black font-sans">
      
      {/* --- TOAST PANEL --- */}
      <AnimatePresence>
        {toast && (
          <motion.div 
            id="toast-notification"
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-6 right-6 z-50 max-w-sm"
          >
            <div className="bg-luxury-dark/95 backdrop-blur-md border border-gold-400/30 px-5 py-4 rounded-2xl shadow-2xl flex items-center gap-3">
              <Sparkles className="text-gold-400 w-5 h-5 shrink-0 animate-pulse" />
              <p className="text-sm font-medium text-luxury-cream">{toast.message}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* --- SITE PUBLIC VUES --- */}
      {view === 'site' && (
        <>
          {/* Navigation de prestige */}
          <nav className="fixed top-0 left-0 right-0 z-40 bg-luxury-black/80 backdrop-blur-md border-b border-gold-400/10">
            <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
              <a href="#" className="flex items-center gap-3" id="brand-logo">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-gold-600 via-gold-400 to-gold-200 flex items-center justify-center shadow-lg shadow-gold-400/20">
                  <Award className="text-luxury-black w-5 h-5" />
                </div>
                <div className="flex flex-col">
                  <span className="font-display font-bold text-2xl tracking-wide bg-gradient-to-r from-gold-100 via-gold-300 to-gold-100 bg-clip-text text-transparent">L'Essence</span>
                  <span className="text-[9px] uppercase tracking-[0.3em] text-gold-400 font-semibold">Maison de gastronomie</span>
                </div>
              </a>

              {/* Menu Desktop */}
              <div className="hidden md:flex items-center gap-8">
                <a href="#menu-signature" className="text-sm font-medium hover:text-gold-400 transition-colors">La Carte</a>
                <a href="#reservations" className="text-sm font-medium hover:text-gold-400 transition-colors">Réservations</a>
                <a href="#commande-ligne" className="text-sm font-medium hover:text-gold-400 transition-colors">Commander</a>
                <a href="#testimonials-section" className="text-sm font-medium hover:text-gold-400 transition-colors">Témoignages</a>
                {commandes.length > 0 && (
                  <button 
                    onClick={() => {
                      if (commandes.length > 0) {
                        setTrackingOrderId(commandes[0].id);
                        const el = document.getElementById('suivi-interactive');
                        if (el) el.scrollIntoView({ behavior: 'smooth' });
                      }
                    }} 
                    className="text-sm font-medium text-gold-400 hover:text-gold-300 transition-colors flex items-center gap-1.5"
                  >
                    <Clock className="w-4 h-4 animate-spin-slow" /> Suivi
                  </button>
                )}
                <button 
                  onClick={() => {
                    setView('admin');
                    showToast("Bienvenue dans votre Espace de Direction Privé.");
                  }}
                  className="bg-gold-400/10 hover:bg-gold-400/20 text-gold-300 border border-gold-400/20 px-4 py-2 rounded-full text-xs font-semibold tracking-wider uppercase transition-all flex items-center gap-2"
                >
                  <ShieldAlert className="w-3.5 h-3.5" /> Espace Privé
                </button>
              </div>

              {/* Menu Mobile Button */}
              <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="md:hidden text-luxury-cream hover:text-gold-400">
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>

            {/* Panel de navigation mobile */}
            <AnimatePresence>
              {mobileMenuOpen && (
                <motion.div 
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="absolute top-20 left-0 right-0 bg-luxury-dark border-b border-gold-400/20 py-6 px-6 flex flex-col gap-4 md:hidden shadow-2xl"
                >
                  <a href="#menu-signature" onClick={() => setMobileMenuOpen(false)} className="py-2 text-lg font-serif tracking-wide border-b border-gold-400/5">La Carte</a>
                  <a href="#reservations" onClick={() => setMobileMenuOpen(false)} className="py-2 text-lg font-serif tracking-wide border-b border-gold-400/5">Réservations</a>
                  <a href="#commande-ligne" onClick={() => setMobileMenuOpen(false)} className="py-2 text-lg font-serif tracking-wide border-b border-gold-400/5">Commander</a>
                  <a href="#testimonials-section" onClick={() => setMobileMenuOpen(false)} className="py-2 text-lg font-serif tracking-wide border-b border-gold-400/5">Témoignages</a>
                  <button 
                    onClick={() => {
                      setView('admin');
                      setMobileMenuOpen(false);
                      showToast("Espace Privé initialisé.");
                    }}
                    className="mt-4 bg-gold-400 text-luxury-black w-full py-3 rounded-full font-semibold tracking-wider text-center"
                  >
                    Espace Privé
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </nav>

          {/* --- HERO BANNER SPECTACULAIRE --- */}
          <section className="relative min-h-[95vh] flex items-center pt-24 overflow-hidden">
            {/* Arrière-plan de luxe, gradients subtils */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(197,141,61,0.1),transparent_50%)]" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_80%,rgba(98,56,31,0.15),transparent_60%)]" />
            <div className="absolute top-1/4 left-1/3 w-96 h-96 bg-gold-600/5 rounded-full filter blur-[100px]" />

            <div className="max-w-7xl mx-auto px-6 w-full relative z-10 py-12">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                
                {/* Texte de présentation */}
                <motion.div 
                  initial={{ opacity: 0, x: -50 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.8 }}
                  className="flex flex-col items-start text-left"
                >
                  <div className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gold-400/10 border border-gold-400/25 rounded-full mb-6">
                    <Star className="w-3.5 h-3.5 text-gold-400 fill-gold-400" />
                    <Star className="w-3.5 h-3.5 text-gold-400 fill-gold-400" />
                    <Star className="w-3.5 h-3.5 text-gold-400 fill-gold-400" />
                    <span className="text-[10px] uppercase tracking-widest font-semibold text-gold-300 ml-1.5">Trois Étoiles Michelin Paris</span>
                  </div>
                  
                  <h1 className="font-display font-medium text-5xl sm:text-7xl leading-[1.1] mb-6 tracking-tight">
                    L'Alchimie de la <br />
                    <span className="font-serif italic text-gold-300 bg-gradient-to-r from-gold-100 via-gold-300 to-gold-400 bg-clip-text text-transparent">Haute Gastronomie</span>
                  </h1>
                  
                  <p className="text-stone-300 text-lg sm:text-xl font-light leading-relaxed mb-8 max-w-xl">
                    Chaque assiette signée par le <strong className="font-medium text-gold-200">Chef Alexandre Beaumont</strong> est un poème architectural éphémère, mariant noblesse sauvage et créativité absolue.
                  </p>

                  <div className="flex flex-wrap gap-4 w-full sm:w-auto">
                    <a href="#menu-signature" className="bg-gradient-to-r from-gold-500 to-gold-400 hover:from-gold-600 hover:to-gold-500 text-luxury-black font-semibold tracking-wider text-xs uppercase px-8 py-4.5 rounded-full shadow-lg shadow-gold-500/20 transition-all flex items-center gap-2">
                      Découvrir la Carte <ChevronRight className="w-4 h-4" />
                    </a>
                    <a href="#reservations" className="bg-luxury-gray/80 hover:bg-luxury-gray border border-gold-400/20 hover:border-gold-400/40 text-gold-300 font-semibold tracking-wider text-xs uppercase px-8 py-4.5 rounded-full transition-all">
                      Réserver une Table
                    </a>
                  </div>

                  {/* Statistiques rapides */}
                  <div className="grid grid-cols-3 gap-8 mt-12 pt-8 border-t border-gold-400/10 w-full max-w-md">
                    <div>
                      <span className="block font-serif text-3xl text-gold-300 font-bold">100%</span>
                      <span className="text-[10px] uppercase tracking-wide text-stone-400">Produits Terroir</span>
                    </div>
                    <div>
                      <span className="block font-serif text-3xl text-gold-300 font-bold">3★</span>
                      <span className="text-[10px] uppercase tracking-wide text-stone-400">Michelin Certifié</span>
                    </div>
                    <div>
                      <span className="block font-serif text-3xl text-gold-300 font-bold text-gradient">#1</span>
                      <span className="text-[10px] uppercase tracking-wide text-stone-400">Expérience Paris</span>
                    </div>
                  </div>
                </motion.div>

                {/* Illustration de plat de prestige */}
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.8, delay: 0.1 }}
                  className="relative flex justify-center lg:justify-end"
                >
                  <div className="relative w-full max-w-lg aspect-square rounded-[2rem] overflow-hidden border border-gold-400/20 shadow-2xl group">
                    <img 
                      src="https://images.pexels.com/photos/262959/pexels-photo-262959.jpeg?auto=compress&cs=tinysrgb&w=800"
                      alt="Art Culinaire"
                      className="w-full h-full object-cover grayscale-[15%] group-hover:scale-105 transition-transform duration-[4s]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-luxury-black/90 via-transparent to-transparent" />
                    
                    {/* Badge flottant royal */}
                    <div className="absolute bottom-6 left-6 right-6 bg-luxury-dark/90 backdrop-blur-md border border-gold-400/30 p-5 rounded-2xl flex items-center justify-between">
                      <div>
                        <span className="text-[10px] uppercase tracking-widest text-gold-400 font-semibold block mb-1">Inspirations du Moment</span>
                        <h4 className="font-serif text-lg font-medium text-luxury-cream">Signature du Chef</h4>
                      </div>
                      <div className="h-10 w-10 rounded-full border border-gold-400/20 flex items-center justify-center text-gold-400">
                        <Star className="w-5 h-5 fill-gold-400" />
                      </div>
                    </div>
                  </div>
                </motion.div>

              </div>
            </div>
          </section>

          {/* --- CARTE SIGNATURE INTERACTIVE (Avec filtrage d'excellence) --- */}
          <section id="menu-signature" className="py-24 border-t border-gold-400/10 bg-luxury-black">
            <div className="max-w-7xl mx-auto px-6">
              
              <div className="text-center max-w-2xl mx-auto mb-16">
                <span className="text-xs uppercase tracking-[0.25em] text-gold-400 font-semibold block mb-3">Expérience Sensorielle</span>
                <h2 className="font-display font-medium text-4xl sm:text-5xl mb-4">Notre Carte Signature</h2>
                <div className="w-16 h-[1px] bg-gold-400 mx-auto my-6" />
                <p className="text-stone-400 font-light text-sm sm:text-base leading-relaxed">
                  Chaque création de notre carte gastronomique représente des semaines de recherche, d'équilibre de textures, de maîtrise absolue des températures et d'accords.
                </p>
              </div>

              {/* Filtres de catégorie d'exception */}
              <div className="flex justify-center gap-3 mb-12 flex-wrap">
                {(['Tous', 'Entrée', 'Plat', 'Dessert'] as const).map(cat => (
                  <button
                    key={cat}
                    onClick={() => setCategoryFilter(cat)}
                    className={`px-6 py-2.5 rounded-full text-xs font-semibold tracking-wider uppercase transition-all ${
                      categoryFilter === cat 
                        ? 'bg-gold-400 text-luxury-black shadow-lg shadow-gold-400/10' 
                        : 'bg-luxury-dark hover:bg-luxury-gray text-stone-300 border border-gold-400/10'
                    }`}
                  >
                    {cat}s
                  </button>
                ))}
              </div>

              {/* Grille des plats */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {filteredPlats.map(plat => (
                  <motion.div
                    key={plat.id}
                    layout
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.5 }}
                    className="bg-luxury-dark border border-gold-400/15 hover:border-gold-400/35 rounded-3xl overflow-hidden shadow-xl transition-all duration-300 flex flex-col group h-full"
                  >
                    {/* Image du plat avec effet zoom au hover */}
                    <div className="relative h-64 overflow-hidden">
                      <img 
                        src={plat.image} 
                        alt={plat.nom}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-[2s]"
                      />
                      <div className="absolute top-4 right-4 bg-luxury-black/80 backdrop-blur-md px-3 py-1 rounded-full border border-gold-400/30">
                        <span className="text-xs text-gold-300 font-semibold tracking-wider uppercase">{plat.categorie}</span>
                      </div>
                    </div>

                    {/* Contenu et prix */}
                    <div className="p-6 flex-grow flex flex-col justify-between">
                      <div>
                        <div className="flex justify-between items-start gap-4 mb-3">
                          <h3 className="font-serif text-2xl font-semibold text-luxury-cream group-hover:text-gold-200 transition-colors">{plat.nom}</h3>
                          <span className="font-serif text-2xl font-bold text-gold-300 shrink-0">{plat.prix}€</span>
                        </div>
                        <p className="text-stone-400 text-sm font-light leading-relaxed mb-6">
                          {plat.description}
                        </p>
                      </div>

                      <button
                        onClick={() => addToCart(plat)}
                        className="w-full py-3 bg-luxury-gray hover:bg-gold-500 hover:text-luxury-black text-gold-300 text-xs font-semibold uppercase tracking-wider rounded-xl transition-all duration-300 border border-gold-400/20 hover:border-gold-500 flex items-center justify-center gap-2"
                      >
                        <ShoppingBag className="w-4 h-4" /> Sélectionner pour la commande
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>

            </div>
          </section>

          {/* --- MODULE DE RÉSERVATION INTERACTIF EN ÉTAPES --- */}
          <section id="reservations" className="py-24 bg-luxury-dark border-t border-b border-gold-400/10 relative">
            <div className="max-w-4xl mx-auto px-6">
              
              <div className="text-center mb-12">
                <span className="text-xs uppercase tracking-[0.25em] text-gold-400 font-semibold block mb-3">Expérience Privilégiée</span>
                <h2 className="font-display font-medium text-4xl sm:text-5xl mb-3">Réserver Votre Table royale</h2>
                <p className="text-stone-400 text-sm font-light mt-4">
                  En raison d'une demande forte, nous vous conseillons de réserver votre table de prestige au moins 15 jours à l'avance.
                </p>
              </div>

              {/* Box de réservation de prestige */}
              <div className="bg-luxury-black border border-gold-400/20 rounded-3xl p-8 sm:p-10 shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 left-0 w-2 h-full bg-gold-400" />
                
                {/* Indicateur d'étapes */}
                <div className="flex items-center justify-between mb-10 max-w-sm mx-auto">
                  {[1, 2, 3, 4].map(idx => (
                    <div key={idx} className="flex items-center">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                        resStep === idx 
                          ? 'bg-gold-400 text-luxury-black scale-110 shadow-lg shadow-gold-400/30' 
                          : resStep > idx 
                            ? 'bg-gold-600/30 text-gold-300 border border-gold-400/30' 
                            : 'bg-luxury-dark text-stone-500 border border-stone-800'
                      }`}>
                        {resStep > idx && idx < 4 ? <Check className="w-4 h-4" /> : idx}
                      </div>
                      {idx < 4 && (
                        <div className={`w-8 sm:w-12 h-[1.5px] mx-1 transition-all ${
                          resStep > idx ? 'bg-gold-400' : 'bg-stone-800'
                        }`} />
                      )}
                    </div>
                  ))}
                </div>

                {/* Formulaire dynamique selon l'étape */}
                <AnimatePresence mode="wait">
                  {resStep === 1 && (
                    <motion.form
                      key="res-step-1"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      onSubmit={handleResStep1Submit}
                      className="space-y-6"
                    >
                      <h3 className="font-serif text-2xl text-gold-300 text-center mb-6">Informations de Séance</h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        <div>
                          <label className="block text-xs uppercase tracking-wider text-gold-400 font-medium mb-2">Sélectionner la Date</label>
                          <input 
                            type="date" 
                            required
                            min={new Date().toISOString().split('T')[0]}
                            value={resData.date}
                            onChange={e => setResData(prev => ({ ...prev, date: e.target.value }))}
                            className="w-full bg-luxury-dark border border-gold-400/20 focus:border-gold-400 rounded-xl px-4 py-3 text-luxury-cream outline-none transition-colors"
                          />
                        </div>
                        <div>
                          <label className="block text-xs uppercase tracking-wider text-gold-400 font-medium mb-2">Choisir l'Heure de Service</label>
                          <select 
                            required
                            value={resData.heure}
                            onChange={e => setResData(prev => ({ ...prev, heure: e.target.value }))}
                            className="w-full bg-luxury-dark border border-gold-400/20 focus:border-gold-400 rounded-xl px-4 py-3 text-luxury-cream outline-none transition-colors"
                          >
                            <option value="">Sélectionnez un horaire</option>
                            <option value="19:00">19:00 - Premier service</option>
                            <option value="19:30">19:30 - Premier service</option>
                            <option value="20:00">20:00 - Service impérial</option>
                            <option value="20:30">20:30 - Service impérial</option>
                            <option value="21:00">21:00 - Dernier service</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs uppercase tracking-wider text-gold-400 font-medium mb-2">Nombre de personnes</label>
                          <input 
                            type="number" 
                            min="1" 
                            max="12" 
                            required
                            value={resData.personnes}
                            onChange={e => setResData(prev => ({ ...prev, personnes: Number(e.target.value) }))}
                            className="w-full bg-luxury-dark border border-gold-400/20 focus:border-gold-400 rounded-xl px-4 py-3 text-luxury-cream outline-none transition-colors"
                          />
                        </div>
                        <div>
                          <label className="block text-xs uppercase tracking-wider text-gold-400 font-medium mb-2">Occasion Célébrée</label>
                          <select 
                            value={resData.occasion}
                            onChange={e => setResData(prev => ({ ...prev, occasion: e.target.value as Reservation['occasion'] }))}
                            className="w-full bg-luxury-dark border border-gold-400/20 focus:border-gold-400 rounded-xl px-4 py-3 text-luxury-cream outline-none transition-colors"
                          >
                            <option value="">Aucune occasion / Repas classique</option>
                            <option value="Romantique">Dîner aux chandelles / Romantique</option>
                            <option value="Anniversaire">Anniversaire mémorable</option>
                            <option value="Affaires">Repas d'affaires confidentiel</option>
                            <option value="Autre">Autre festivité d'exception</option>
                          </select>
                        </div>
                        <div className="sm:col-span-2">
                          <label className="block text-xs uppercase tracking-wider text-gold-400 font-medium mb-2">Notes & Souhaits Particuliers</label>
                          <textarea 
                            rows={3}
                            placeholder="Allergies notables, préférences de placement, salon privé..."
                            value={resData.notes}
                            onChange={e => setResData(prev => ({ ...prev, notes: e.target.value }))}
                            className="w-full bg-luxury-dark border border-gold-400/20 focus:border-gold-400 rounded-xl px-4 py-3 text-luxury-cream outline-none transition-colors"
                          />
                        </div>
                      </div>

                      <div className="flex justify-end pt-4">
                        <button type="submit" className="bg-gold-400 hover:bg-gold-500 text-luxury-black font-semibold uppercase tracking-wider text-xs px-8 py-4 rounded-xl transition-all">
                          Continuer la réservation
                        </button>
                      </div>
                    </motion.form>
                  )}

                  {resStep === 2 && (
                    <motion.form
                      key="res-step-2"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      onSubmit={handleResStep2Submit}
                      className="space-y-6"
                    >
                      <h3 className="font-serif text-2xl text-gold-300 text-center mb-6">Vos Coordonnées</h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        <div className="sm:col-span-2">
                          <label className="block text-xs uppercase tracking-wider text-gold-400 font-medium mb-2">Nom & Prénom</label>
                          <input 
                            type="text" 
                            required
                            value={resData.nom}
                            onChange={e => setResData(prev => ({ ...prev, nom: e.target.value }))}
                            className="w-full bg-luxury-dark border border-gold-400/20 focus:border-gold-400 rounded-xl px-4 py-3 text-luxury-cream outline-none transition-colors"
                          />
                        </div>
                        <div>
                          <label className="block text-xs uppercase tracking-wider text-gold-400 font-medium mb-2">Adresse de Courriel</label>
                          <input 
                            type="email" 
                            required
                            value={resData.email}
                            onChange={e => setResData(prev => ({ ...prev, email: e.target.value }))}
                            className="w-full bg-luxury-dark border border-gold-400/20 focus:border-gold-400 rounded-xl px-4 py-3 text-luxury-cream outline-none transition-colors"
                          />
                        </div>
                        <div>
                          <label className="block text-xs uppercase tracking-wider text-gold-400 font-medium mb-2">Numéro de Téléphone</label>
                          <input 
                            type="tel" 
                            required
                            value={resData.telephone}
                            onChange={e => setResData(prev => ({ ...prev, telephone: e.target.value }))}
                            className="w-full bg-luxury-dark border border-gold-400/20 focus:border-gold-400 rounded-xl px-4 py-3 text-luxury-cream outline-none transition-colors"
                          />
                        </div>
                      </div>

                      <div className="flex justify-between pt-4">
                        <button 
                          type="button" 
                          onClick={() => setResStep(1)}
                          className="border border-gold-400/20 hover:border-gold-400/40 text-gold-300 font-semibold uppercase tracking-wider text-xs px-6 py-4 rounded-xl transition-all"
                        >
                          Retour
                        </button>
                        <button type="submit" className="bg-gold-400 hover:bg-gold-500 text-luxury-black font-semibold uppercase tracking-wider text-xs px-8 py-4 rounded-xl transition-all">
                          Vérifier les détails
                        </button>
                      </div>
                    </motion.form>
                  )}

                  {resStep === 3 && (
                    <motion.div
                      key="res-step-3"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="space-y-6"
                    >
                      <h3 className="font-serif text-2xl text-gold-300 text-center mb-6">Confirmer vos renseignements</h3>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 bg-luxury-dark border border-gold-400/10 p-6 rounded-2xl">
                        <div>
                          <span className="block text-[10px] uppercase tracking-wider text-gold-400 mb-1">Date & Heure</span>
                          <p className="text-luxury-cream font-medium text-base">{resData.date} à {resData.heure}</p>
                        </div>
                        <div>
                          <span className="block text-[10px] uppercase tracking-wider text-gold-400 mb-1">Couverts</span>
                          <p className="text-luxury-cream font-medium text-base">{resData.personnes} Personnes {resData.occasion ? `(${resData.occasion})` : ''}</p>
                        </div>
                        <div>
                          <span className="block text-[10px] uppercase tracking-wider text-gold-400 mb-1">Client de prestige</span>
                          <p className="text-luxury-cream font-medium text-base">{resData.nom}</p>
                        </div>
                        <div>
                          <span className="block text-[10px] uppercase tracking-wider text-gold-400 mb-1">Contact</span>
                          <p className="text-luxury-cream text-sm">{resData.email}<br />{resData.telephone}</p>
                        </div>
                        {resData.notes && (
                          <div className="sm:col-span-2 border-t border-gold-400/10 pt-4 mt-2">
                            <span className="block text-[10px] uppercase tracking-wider text-gold-400 mb-1">Instructions</span>
                            <p className="text-stone-300 text-sm italic">"{resData.notes}"</p>
                          </div>
                        )}
                      </div>

                      <div className="flex justify-between pt-4">
                        <button 
                          type="button" 
                          onClick={() => setResStep(2)}
                          className="border border-gold-400/20 hover:border-gold-400/40 text-gold-300 font-semibold uppercase tracking-wider text-xs px-6 py-4 rounded-xl transition-all"
                        >
                          Modifier
                        </button>
                        <button 
                          type="button"
                          onClick={confirmReservation}
                          className="bg-gold-400 hover:bg-gold-500 text-luxury-black font-semibold uppercase tracking-wider text-xs px-10 py-4 rounded-xl transition-all shadow-lg shadow-gold-400/10"
                        >
                          Confirmer la Réservation
                        </button>
                      </div>
                    </motion.div>
                  )}

                  {resStep === 4 && (
                    <motion.div
                      key="res-step-4"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="text-center py-8 space-y-6"
                    >
                      <div className="w-16 h-16 bg-gold-400/20 rounded-full flex items-center justify-center mx-auto border border-gold-400">
                        <CheckCircle className="w-8 h-8 text-gold-400" />
                      </div>
                      <h3 className="font-display text-3xl text-gold-300">Réservation Enregistrée !</h3>
                      <p className="text-stone-300 max-w-md mx-auto">
                        Votre table d'exception chez <strong>L'Essence</strong> pour <strong>{resData.personnes} convives</strong> le <strong>{resData.date}</strong> à <strong>{resData.heure}</strong> est maintenant confirmée par nos services.
                      </p>
                      <p className="text-sm text-stone-500 font-light">
                        Veuillez vous munir de votre e-mail de confirmation à votre entrée sous la verrière.
                      </p>
                      <div className="pt-6">
                        <button 
                          onClick={resetReservationForm}
                          className="bg-gold-400/10 hover:bg-gold-400/20 text-gold-300 border border-gold-400/20 px-8 py-3.5 rounded-full text-xs font-semibold tracking-wider uppercase transition-all"
                        >
                          Saisir une nouvelle réservation
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

              </div>
            </div>
          </section>

          {/* --- MODULE PANIER & COMMANDE EN LIGNE --- */}
          <section id="commande-ligne" className="py-24 bg-luxury-black">
            <div className="max-w-7xl mx-auto px-6">
              
              <div className="text-center max-w-2xl mx-auto mb-16">
                <span className="text-xs uppercase tracking-[0.25em] text-gold-400 font-semibold block mb-3">Expérience At Home</span>
                <h2 className="font-display font-medium text-4xl sm:text-5xl mb-4">Maison d'Exception chez Vous</h2>
                <div className="w-16 h-[1px] bg-gold-400 mx-auto my-6" />
                <p className="text-stone-400 font-light text-sm">
                  Commandez nos plats signature préparés à la minute par notre brigade et livrés par nos chauffeurs d'exception dans Paris centre.
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
                
                {/* Visualisation Panier */}
                <div className="lg:col-span-7 space-y-6">
                  <div className="bg-luxury-dark border border-gold-400/15 rounded-3xl p-6 sm:p-8 shadow-xl">
                    <h3 className="font-serif text-2xl text-gold-300 mb-6 flex items-center gap-2">
                      <ShoppingBag className="w-6 h-6" /> Votre Sélection Courante
                    </h3>

                    {cart.length === 0 ? (
                      <div className="text-center py-12">
                        <p className="text-stone-500 italic mb-6">Aucun plat n'a été sélectionné pour le moment.</p>
                        <a href="#menu-signature" className="inline-block bg-gold-400/10 hover:bg-gold-400/25 border border-gold-400/30 text-gold-300 px-6 py-3 rounded-full text-xs font-semibold uppercase tracking-wider transition-all">
                          Parcourir Notre Carte Signature
                        </a>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {cart.map(item => (
                          <div key={item.plat.id} className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-gold-400/10 pb-4 last:border-0 last:pb-0 gap-4">
                            <div className="flex items-center gap-4">
                              <img src={item.plat.image} alt={item.plat.nom} className="w-14 h-14 object-cover rounded-xl" />
                              <div>
                                <h4 className="font-serif font-medium text-lg">{item.plat.nom}</h4>
                                <span className="text-xs text-gold-400 font-medium">{item.plat.prix}€ l'unité</span>
                              </div>
                            </div>
                            
                            <div className="flex items-center justify-between sm:justify-end gap-6">
                              <div className="flex items-center gap-2.5 bg-luxury-black/60 px-3 py-1.5 rounded-lg border border-gold-400/10">
                                <button onClick={() => updateCartQty(item.plat.id, -1)} className="text-stone-400 hover:text-gold-300 p-0.5">
                                  <Minus className="w-3.5 h-3.5" />
                                </button>
                                <span className="text-sm font-semibold w-6 text-center">{item.qty}</span>
                                <button onClick={() => updateCartQty(item.plat.id, 1)} className="text-stone-400 hover:text-gold-300 p-0.5">
                                  <Plus className="w-3.5 h-3.5" />
                                </button>
                              </div>
                              <span className="font-serif text-lg font-bold text-gold-300 min-w-[60px] text-right">{item.plat.prix * item.qty}€</span>
                              <button onClick={() => removeFromCart(item.plat.id)} className="text-red-400 hover:text-red-300">
                                <Trash2 className="w-4.5 h-4.5" />
                              </button>
                            </div>
                          </div>
                        ))}

                        {/* Totalisation */}
                        <div className="border-t-2 border-dashed border-gold-400/20 pt-6 mt-6 flex justify-between items-center">
                          <span className="font-medium text-stone-300 uppercase tracking-widest text-sm">Total Commande</span>
                          <span className="font-serif text-3xl font-extrabold text-gold-300">{cartTotal}€</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Formulaire de validation / Checkout étape-par-étape */}
                <div className="lg:col-span-5">
                  <AnimatePresence mode="wait">
                    {cart.length > 0 && (
                      <motion.div 
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -30 }}
                        className="bg-luxury-dark border border-gold-400/20 rounded-3xl p-6 sm:p-8 shadow-xl"
                      >
                        <h3 className="font-serif text-2xl text-gold-300 mb-6 text-center">Formulaire de Livraison</h3>
                        
                        {/* Step bar */}
                        <div className="flex items-center justify-center gap-2 mb-8">
                          {[1, 2, 3].map(step => (
                            <div 
                              key={step} 
                              className={`w-3 h-3 rounded-full ${
                                orderStep === step 
                                  ? 'bg-gold-400 animate-pulse' 
                                  : orderStep > step 
                                    ? 'bg-gold-600' 
                                    : 'bg-stone-800'
                              }`} 
                            />
                          ))}
                        </div>

                        {orderStep === 1 && (
                          <form onSubmit={handleOrderSubmit} className="space-y-4">
                            <div>
                              <label className="block text-xs uppercase tracking-wider text-gold-400 font-medium mb-1.5">Nom Complet</label>
                              <input 
                                type="text"
                                required
                                placeholder="Sophie Martin"
                                value={orderData.nom}
                                onChange={e => setOrderData(prev => ({ ...prev, nom: e.target.value }))}
                                className="w-full bg-luxury-black border border-gold-400/20 focus:border-gold-400 rounded-xl px-4 py-3 text-sm outline-none transition-colors"
                              />
                            </div>
                            <div>
                              <label className="block text-xs uppercase tracking-wider text-gold-400 font-medium mb-1.5">Adresse de Courriel</label>
                              <input 
                                type="email"
                                required
                                placeholder="sophie@luxe.fr"
                                value={orderData.email}
                                onChange={e => setOrderData(prev => ({ ...prev, email: e.target.value }))}
                                className="w-full bg-luxury-black border border-gold-400/20 focus:border-gold-400 rounded-xl px-4 py-3 text-sm outline-none transition-colors"
                              />
                            </div>
                            <div>
                              <label className="block text-xs uppercase tracking-wider text-gold-400 font-medium mb-1.5">Numéro de Mobile</label>
                              <input 
                                type="tel"
                                required
                                placeholder="+33 6 12 34 56 78"
                                value={orderData.telephone}
                                onChange={e => setOrderData(prev => ({ ...prev, telephone: e.target.value }))}
                                className="w-full bg-luxury-black border border-gold-400/20 focus:border-gold-400 rounded-xl px-4 py-3 text-sm outline-none transition-colors"
                              />
                            </div>
                            <div>
                              <label className="block text-xs uppercase tracking-wider text-gold-400 font-medium mb-1.5">Adresse Exacte de Livraison (Paris)</label>
                              <input 
                                type="text"
                                required
                                placeholder="15 Rue de la Paix, Paris, 75002"
                                value={orderData.adresse}
                                onChange={e => setOrderData(prev => ({ ...prev, adresse: e.target.value }))}
                                className="w-full bg-luxury-black border border-gold-400/20 focus:border-gold-400 rounded-xl px-4 py-3 text-sm outline-none transition-colors"
                              />
                            </div>
                            <button
                              type="submit"
                              className="w-full py-4 bg-gold-400 hover:bg-gold-500 text-luxury-black font-semibold uppercase tracking-wider text-xs rounded-xl transition-all shadow-lg"
                            >
                              Suivant
                            </button>
                          </form>
                        )}

                        {orderStep === 2 && (
                          <div className="space-y-6">
                            <h4 className="font-serif text-lg text-gold-200">Validation Finale du Chef</h4>
                            
                            <div className="space-y-2 text-sm text-stone-300">
                              <p><strong>Destinataire :</strong> {orderData.nom}</p>
                              <p><strong>Adresse de Recette :</strong> {orderData.adresse}</p>
                              <p><strong>Téléphone :</strong> {orderData.telephone}</p>
                              <p><strong>Email :</strong> {orderData.email}</p>
                            </div>

                            <div className="bg-luxury-black p-4 rounded-xl border border-gold-400/10 space-y-1">
                              <div className="flex justify-between text-xs">
                                <span>Total Plats :</span>
                                <span className="font-semibold text-gold-400">{cartTotal}€</span>
                              </div>
                              <div className="flex justify-between text-xs">
                                <span>Livraison d'exception :</span>
                                <span className="text-green-400">Offerte</span>
                              </div>
                            </div>

                            <div className="flex gap-3">
                              <button 
                                onClick={() => setOrderStep(1)}
                                className="w-1/3 py-3.5 border border-gold-400/20 hover:border-gold-400/40 text-gold-300 text-xs font-semibold uppercase tracking-wider rounded-xl transition-all"
                              >
                                Retour
                              </button>
                              <button 
                                onClick={confirmCommande}
                                className="w-2/3 py-3.5 bg-gold-400 hover:bg-gold-500 text-luxury-black text-xs font-semibold uppercase tracking-wider rounded-xl transition-all shadow-lg"
                              >
                                Valider & Commander
                              </button>
                            </div>
                          </div>
                        )}

                        {orderStep === 3 && (
                          <div className="text-center py-6 space-y-4">
                            <div className="w-12 h-12 bg-green-500/10 rounded-full flex items-center justify-center mx-auto border border-green-500/20">
                              <Check className="w-6 h-6 text-green-400 animate-bounce" />
                            </div>
                            <h4 className="font-serif text-xl text-gold-300">Cuisine Validée !</h4>
                            <p className="text-xs text-stone-400 leading-relaxed">
                              Le Chef Alexandre Beaumont prépare vos plats. Vous pouvez en temps réel suivre la cuisson et la livraison ci-dessous.
                            </p>
                            <button 
                              onClick={() => {
                                setOrderStep(1);
                                setOrderData({ nom: '', email: '', telephone: '', adresse: '' });
                              }}
                              className="text-xs text-gold-400 underline"
                            >
                              Passer un autre ordre
                            </button>
                          </div>
                        )}

                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

              </div>
            </div>
          </section>

          {/* --- MODULE INTERACTIF DE SUIVI DE COMMANDE INTERFACE --- */}
          <section id="suivi-interactive" className="py-24 bg-luxury-dark border-t border-b border-gold-400/10">
            <div className="max-w-4xl mx-auto px-6">
              
              <div className="text-center mb-12">
                <span className="text-xs uppercase tracking-[0.25em] text-gold-400 font-semibold block mb-3">En Direct de la Cuisine</span>
                <h2 className="font-display font-medium text-3xl sm:text-4xl">Suivi de Préparation Interactif</h2>
                <p className="text-stone-400 text-sm mt-3">
                  Découvrez l'état de confection et d'acheminement de vos créations gastronomiques par un tracé de prestige.
                </p>
              </div>

              {activeTrackingOrder ? (
                <div className="bg-luxury-black border border-gold-400/25 p-8 rounded-3xl shadow-2xl relative">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pb-6 border-b border-gold-400/10">
                    <div>
                      <span className="text-[10px] uppercase tracking-wider text-stone-500">Référence Commande</span>
                      <h3 className="font-serif text-2xl text-gold-300 font-bold">Commande #{activeTrackingOrder.id}</h3>
                    </div>
                    <div className="text-left sm:text-right">
                      <span className="text-[10px] uppercase tracking-wider text-stone-500 block">Destinataire</span>
                      <span className="text-sm font-semibold text-luxury-cream">{activeTrackingOrder.clientNom}</span>
                    </div>
                  </div>

                  {/* Frise Chronologique Interactive de Luxe */}
                  <div className="relative py-8">
                    {/* Ligne d'arrière-plan */}
                    <div className="absolute top-[44px] left-8 right-8 h-1 bg-stone-800 rounded-full" />
                    
                    {/* Ligne d'avancement active */}
                    <div 
                      className="absolute top-[44px] left-8 h-1 bg-gradient-to-r from-gold-600 to-gold-450 rounded-full transition-all duration-[1.5s]" 
                      style={{ 
                        width: activeTrackingOrder.status === 'En préparation' ? '12%' : 
                               activeTrackingOrder.status === 'Emballage' ? '45%' : 
                               activeTrackingOrder.status === 'En route' ? '78%' : '93%'
                      }}
                    />

                    {/* Nodes interactifs */}
                    <div className="relative flex justify-between">
                      {[
                        { code: 'En préparation', label: 'Cuisine', sub: 'Préparation' },
                        { code: 'Emballage', label: 'Dressage', sub: 'Cloche argent' },
                        { code: 'En route', label: 'Départ', sub: 'Chauffeur privé' },
                        { code: 'Livrée', label: 'Arrivée', sub: 'Livré & dégusté' }
                      ].map((n, idx) => {
                        const statusWeights: Record<string, number> = { 'En préparation': 1, 'Emballage': 2, 'En route': 3, 'Livrée': 4 };
                        const orderWeight = statusWeights[activeTrackingOrder.status] || 1;
                        const nodeWeight = statusWeights[n.code];
                        const isCompleted = orderWeight >= nodeWeight;
                        const isActive = orderWeight === nodeWeight;

                        return (
                          <div key={n.code} className="flex flex-col items-center">
                            <div className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${
                              isActive 
                                ? 'bg-gold-400 text-luxury-black scale-125 shadow-xl shadow-gold-400/40 ring-4 ring-gold-400/20' 
                                : isCompleted 
                                  ? 'bg-gold-600 text-luxury-cream border border-gold-400' 
                                  : 'bg-luxury-dark text-stone-600 border border-stone-800'
                            }`}>
                              {isCompleted && !isActive ? <Check className="w-5 h-5" /> : nodeWeight}
                            </div>
                            <span className="text-xs font-semibold text-luxury-cream mt-4 tracking-wider">{n.label}</span>
                            <span className="text-[9px] uppercase tracking-wide text-stone-500 mt-1">{n.sub}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="mt-8 bg-luxury-dark p-5 rounded-2xl border border-gold-400/10 text-center">
                    <p className="text-sm font-medium">
                      Statut actuel en temps réel : <strong className="text-gold-300 uppercase tracking-widest text-xs">{activeTrackingOrder.status}</strong>
                    </p>
                    <p className="text-[11px] text-stone-400 mt-1">
                      (Modifiez le statut dans votre <span className="underline cursor-pointer text-gold-400" onClick={() => { setView('admin'); setAdminSection('commandes'); }}>Espace Privé</span> pour tester dynamiquement le tracé).
                    </p>
                  </div>
                </div>
              ) : (
                <div className="bg-luxury-black border border-stone-900 px-6 py-12 rounded-3xl text-center">
                  <Clock className="w-10 h-10 text-gold-400/40 mx-auto mb-4" />
                  <p className="text-stone-400 italic">Aucune commande active détectée pour le suivi interactif en direct.</p>
                </div>
              )}

            </div>
          </section>

          {/* --- TÉMOIGNAGES CLIENTS & ÉVALUATION ÉTAPE PAR ÉTAPE --- */}
          <section id="testimonials-section" className="py-24 bg-luxury-black bg-gradient-to-b from-luxury-black to-luxury-dark/50">
            <div className="max-w-7xl mx-auto px-6">
              
              <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
                <div className="text-left">
                  <span className="text-xs uppercase tracking-[0.25em] text-gold-400 font-semibold block mb-3 font-serif">Avis des Convives</span>
                  <h2 className="font-display font-medium text-4xl sm:text-5xl">Le Témoignage du Goût</h2>
                </div>
                <button 
                  onClick={resetTestimonialForm}
                  className="bg-gold-400 hover:bg-gold-500 text-luxury-black font-semibold uppercase tracking-wider text-xs px-6 py-4 rounded-xl transition-all self-start md:self-auto"
                >
                  Raconter mon expérience
                </button>
              </div>

              {/* Formulaire de Témoignage Étape par Étape */}
              {testiStep < 3 && testiData.auteur === '' && (
                <div className="mb-16 bg-luxury-dark border border-gold-400/15 rounded-3xl p-6 sm:p-8 max-w-2xl mx-auto">
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="font-serif text-xl text-gold-300">Votre évaluation étape par étape</h3>
                    <span className="text-xs text-stone-500">Étape {testiStep} de 2</span>
                  </div>

                  {testiStep === 1 && (
                    <div className="space-y-6 text-center">
                      <p className="text-sm text-stone-300">Sélectionnez votre niveau de satisfaction générale</p>
                      <div className="flex justify-center gap-2">
                        {[1, 2, 3, 4, 5].map(n => (
                          <button 
                            key={n} 
                            onClick={() => {
                              setTestiData(prev => ({ ...prev, note: n }));
                              setTestiStep(2);
                            }}
                            className="p-3 bg-luxury-black hover:bg-gold-400/10 border border-gold-400/20 hover:border-gold-400/50 rounded-full transition-all text-gold-300 flex flex-col items-center justify-center w-12 h-12 sm:w-16 sm:h-16"
                          >
                            <span className="font-extrabold text-sm sm:text-base">{n}</span>
                            <Star className="w-3 h-3 fill-gold-400 text-gold-400" />
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {testiStep === 2 && (
                    <div className="space-y-4">
                      <div>
                        <label className="block text-xs uppercase tracking-wider text-gold-400 font-medium mb-1.5">Votre Nom ou pseudonyme</label>
                        <input 
                          type="text"
                          required
                          value={testiData.auteur}
                          onChange={e => setTestiData(prev => ({ ...prev, auteur: e.target.value }))}
                          placeholder="Claire L."
                          className="w-full bg-luxury-black border border-gold-400/20 focus:border-gold-400 rounded-xl px-4 py-3 text-sm outline-none transition-colors"
                        />
                      </div>
                      <div>
                        <label className="block text-xs uppercase tracking-wider text-gold-400 font-medium mb-1.5">Quels souvenirs gardez-vous de votre repas ?</label>
                        <textarea 
                          rows={4}
                          required
                          value={testiData.texte}
                          onChange={e => setTestiData(prev => ({ ...prev, texte: e.target.value }))}
                          placeholder="Le raffinement gastronomique, l'accord mets-vins, l'attention du service de prestige..."
                          className="w-full bg-luxury-black border border-gold-400/20 focus:border-gold-400 rounded-xl px-4 py-3 text-sm outline-none transition-colors"
                        />
                      </div>
                      <div className="flex justify-between pt-4">
                        <button 
                          onClick={() => setTestiStep(1)} 
                          className="text-xs uppercase tracking-wider underline text-stone-400 hover:text-gold-300"
                        >
                          Retour
                        </button>
                        <button 
                          onClick={submitTestimonial}
                          className="bg-gold-400 hover:bg-gold-500 text-luxury-black text-xs font-semibold uppercase tracking-wider px-6 py-3 rounded-lg"
                        >
                          Publier l'avis
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {testiStep === 3 && (
                <div className="mb-16 bg-luxury-dark/80 border border-gold-400/20 rounded-3xl p-8 text-center max-w-xl mx-auto space-y-4">
                  <CheckCircle className="w-12 h-12 text-gold-400 mx-auto" />
                  <h3 className="font-serif text-2xl text-gold-200">Votre Note est publiée</h3>
                  <p className="text-stone-300 text-sm">
                    Nous vous remercions pour ce geste de fidélité. Vos commentaires sont transmis directement au Chef et à sa brigade d'exception.
                  </p>
                  <button 
                    onClick={() => setTestiStep(1)} 
                    className="text-xs text-gold-400 underline uppercase tracking-wider font-semibold"
                  >
                    Laisser un nouvel avis
                  </button>
                </div>
              )}

              {/* Grille des témoignages d'exception */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {testimonials.map(t => (
                  <motion.div
                    key={t.id}
                    className="bg-luxury-dark/60 border-l-4 border-l-gold-400 border border-y-gold-400/10 border-r-gold-400/10 p-8 rounded-2xl flex flex-col justify-between group h-full relative"
                  >
                    <div>
                      {/* Évaluation étoiles */}
                      <div className="flex items-center gap-1 text-gold-400 mb-4">
                        {Array.from({ length: 5 }).map((_, idx) => (
                          <Star 
                            key={idx} 
                            className={`w-4 h-4 ${idx < t.note ? 'fill-gold-400 text-gold-400' : 'text-stone-700'}`} 
                          />
                        ))}
                      </div>

                      <p className="text-stone-300 text-sm font-light leading-relaxed italic mb-6">
                        "{t.texte}"
                      </p>
                    </div>

                    <div className="flex items-center gap-3 pt-4 border-t border-gold-400/10">
                      <div className={`w-9 h-9 rounded-full ${t.avatarColor || 'bg-amber-600'} text-luxury-black flex items-center justify-center font-bold text-sm`}>
                        {t.auteur.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <h4 className="font-semibold text-sm">{t.auteur}</h4>
                        <span className="text-[10px] text-stone-500 font-light block">{t.date}</span>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>

            </div>
          </section>

          {/* --- PIED DE PAGE --- */}
          <footer className="bg-luxury-black border-t border-gold-400/10 pt-16 pb-12 text-stone-300 font-light">
            <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-12 mb-12">
              <div className="space-y-4">
                <h3 className="font-display text-2xl text-gold-300 font-medium">L'Essence</h3>
                <p className="text-sm text-stone-400">
                  Trois étoiles reconduites de haute lignée. Maison parisienne d'exception et de poésie sensorielle indéfectible.
                </p>
                <div className="flex gap-4 pt-2">
                  <Star className="text-gold-400 w-4 h-4" />
                  <Star className="text-gold-400 w-4 h-4" />
                  <Star className="text-gold-400 w-4 h-4" />
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="font-serif text-lg text-gold-300 font-semibold uppercase tracking-wider">Contact & Horaires</h4>
                <div className="space-y-2 text-sm text-stone-400">
                  <p className="flex items-center gap-2"><MapPin className="w-4 h-4 text-gold-400" /> 15 Rue de la Paix, Paris, France</p>
                  <p className="flex items-center gap-2"><Phone className="w-4 h-4 text-gold-400" /> +33 (0)1 42 36 98 47</p>
                  <p className="flex items-center gap-2"><Mail className="w-4 h-4 text-gold-400" /> reservations@lessence.fr</p>
                  <p className="pt-2 text-xs italic text-gold-400">Mardi au Samedi : 19h00 à 23h30</p>
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="font-serif text-lg text-gold-300 font-semibold uppercase tracking-wider">Conciergerie digital</h4>
                <p className="text-sm text-stone-400">
                  Planifiez vos convives à L'Essence depuis notre application numérique en toute confiance.
                </p>
                <button 
                  onClick={() => { setView('admin'); }}
                  className="bg-luxury-dark/80 hover:bg-gold-400 hover:text-luxury-black border border-gold-400/20 text-gold-400 text-xs px-4 py-2 rounded transition-all uppercase tracking-wider font-semibold"
                >
                  Accès Privé d'Administration
                </button>
              </div>
            </div>

            <div className="max-w-7xl mx-auto px-6 pt-8 border-t border-gold-400/5 text-center text-xs text-stone-500">
              <p>© 2026 L'Essence Paris. Tous droits réservés. L'excellence gastronomique française historique.</p>
            </div>
          </footer>
        </>
      )}

      {/* --- PANNEAU DE DIRECTION PRIVÉ (ESPACE ADMINISTRATION FLUIDE & ULTRA INTUITIF) --- */}
      {view === 'admin' && (
        <div className="flex flex-col lg:flex-row min-h-screen">
          
          {/* Sidebar Admin de prestige */}
          <aside className="lg:w-80 bg-luxury-dark border-r border-gold-400/15 p-6 space-y-8 shrink-0 flex flex-col justify-between">
            <div className="space-y-8">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Award className="text-gold-400 w-6 h-6" />
                  <div>
                    <h3 className="font-serif leading-tight text-xl text-gold-300 font-bold">L'Essence</h3>
                    <span className="text-[10px] uppercase tracking-widest text-stone-400">Espace Privé</span>
                  </div>
                </div>
                <button 
                  onClick={() => setView('site')}
                  className="bg-luxury-black hover:bg-gold-400/10 text-gold-400 p-2 rounded-xl transition-all border border-gold-400/20"
                  title="Retour au site public"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
              </div>

              {/* Navigation Admin */}
              <nav className="space-y-1">
                {[
                  { id: 'dashboard', label: "Tableau de Bord", icon: LayoutDashboard },
                  { id: 'plats', label: "Gestion des Créations", icon: Utensils },
                  { id: 'commandes', label: "Gestion des Commandes", icon: ShoppingBag },
                  { id: 'reservations', label: "Suivi des Tableaux", icon: Calendar },
                  { id: 'clients', label: "Registres Clients", icon: Users },
                  { id: 'testimonials', label: "Modération Avis", icon: MessageSquare }
                ].map(item => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      onClick={() => setAdminSection(item.id as any)}
                      className={`w-full text-left px-4 py-3.5 rounded-xl text-sm font-semibold tracking-wide transition-all flex items-center gap-3 ${
                        adminSection === item.id 
                          ? 'bg-gradient-to-r from-gold-400/20 to-gold-400/5 text-gold-300 border-l-4 border-l-gold-400' 
                          : 'text-stone-400 hover:text-gold-400 hover:bg-luxury-black/40'
                      }`}
                    >
                      <Icon className="w-5 h-5 shrink-0" />
                      {item.label}
                    </button>
                  );
                })}
              </nav>
            </div>

            <div className="pt-8 border-t border-gold-400/5 text-stone-500 text-xs">
              <span className="block font-semibold text-gold-400/40">Direction Générale v1.1</span>
              <span>L'Essence Paris France</span>
            </div>
          </aside>

          {/* Zone du contenu d'administration */}
          <main className="flex-grow p-6 sm:p-10 space-y-8 bg-gradient-to-b from-luxury-black via-luxury-black to-luxury-dark/30">
            
            {/* Header Admin */}
            <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-gold-400/10">
              <div>
                <span className="text-xs uppercase tracking-[0.2em] text-gold-400 block mb-1">Command Center</span>
                <h1 className="font-display font-medium text-3xl sm:text-4xl text-luxury-cream">
                  {adminSection === 'dashboard' && "Tableau de Bord en Temps Réel"}
                  {adminSection === 'plats' && "Registre des Créations Signature"}
                  {adminSection === 'commandes' && "Direction des Commandes Ligne"}
                  {adminSection === 'reservations' && "Registre de Placement Tables"}
                  {adminSection === 'clients' && "Clientèle Fidélisée & VIP"}
                  {adminSection === 'testimonials' && "Modération des Témoignages"}
                </h1>
              </div>
              <div className="bg-luxury-dark px-4 py-2 rounded-xl border border-gold-400/15 text-xs text-gold-300 font-medium">
                Paris, {new Date().toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
              </div>
            </header>

            {/* SECTION ADMIN : DASHBOARD */}
            {adminSection === 'dashboard' && (
              <div className="space-y-8">
                {/* Statistiques clés de luxe */}
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
                  <div className="bg-luxury-dark p-6 rounded-2xl border border-gold-400/10 space-y-2">
                    <span className="text-[10px] uppercase tracking-widest text-stone-400 font-semibold block">Chiffre d'Affaires</span>
                    <h3 className="font-serif text-4xl font-bold text-gold-300">{totalRevenue.toFixed(2)}€</h3>
                    <p className="text-[10px] text-green-400">Commandes livrées & réservations estimées</p>
                  </div>
                  <div className="bg-luxury-dark p-6 rounded-2xl border border-gold-400/10 space-y-2">
                    <span className="text-[10px] uppercase tracking-widest text-stone-400 font-semibold block">Commandes Clients</span>
                    <h3 className="font-serif text-4xl font-bold text-gold-300">{commandes.length}</h3>
                    <p className="text-[10px] text-stone-500">En cuisine, en transit ou terminées</p>
                  </div>
                  <div className="bg-luxury-dark p-6 rounded-2xl border border-gold-400/10 space-y-2">
                    <span className="text-[10px] uppercase tracking-widest text-stone-400 font-semibold block">Tableaux Réservez</span>
                    <h3 className="font-serif text-4xl font-bold text-gold-300">{reservations.length}</h3>
                    <p className="text-[10px] text-stone-500">Registres de table validés</p>
                  </div>
                  <div className="bg-luxury-dark p-6 rounded-2xl border border-gold-400/10 space-y-2">
                    <span className="text-[10px] uppercase tracking-widest text-stone-400 font-semibold block">Clientèle de Prestige</span>
                    <h3 className="font-serif text-4xl font-bold text-gold-300">{uniqueClients}</h3>
                    <p className="text-[10px] text-stone-500">Emails uniques répertoriés</p>
                  </div>
                </div>

                {/* Dernières Commandes d'Exception */}
                <div className="bg-luxury-dark rounded-3xl p-6 border border-gold-400/10">
                  <h3 className="font-serif text-2xl text-gold-300 mb-6 font-semibold">Dernières Activités d'Achat</h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-sm">
                      <thead>
                        <tr className="border-b border-gold-400/10 text-stone-400 uppercase text-[10px] tracking-widest">
                          <th className="py-4 px-3">ID</th>
                          <th className="py-4 px-3">Client</th>
                          <th className="py-4 px-3">Date</th>
                          <th className="py-4 px-3">Total</th>
                          <th className="py-4 px-3">Statut Actuel</th>
                          <th className="py-4 px-3 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {commandes.slice(0, 5).map(c => (
                          <tr key={c.id} className="border-b border-gold-400/5 hover:bg-luxury-black/40">
                            <td className="py-4 px-3 font-semibold text-gold-300">#{c.id}</td>
                            <td className="py-4 px-3">{c.clientNom}</td>
                            <td className="py-4 px-3 text-stone-400">{c.date}</td>
                            <td className="py-4 px-3 font-bold">{c.total}€</td>
                            <td className="py-4 px-3">
                              <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                                c.status === 'Livrée' ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-gold-400/10 text-gold-300 border border-gold-400/25'
                              }`}>
                                {c.status}
                              </span>
                            </td>
                            <td className="py-4 px-3 text-right">
                              <button 
                                onClick={() => setSelectedAdminOrder(c)}
                                className="p-2 border border-gold-400/10 hover:border-gold-400 text-gold-300 rounded"
                              >
                                <Eye className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* SECTION ADMIN : GESTION DES CRÉATIONS (CRUD) */}
            {adminSection === 'plats' && (
              <div className="space-y-6">
                <div className="flex justify-between items-center bg-luxury-dark p-4 rounded-xl border border-gold-400/10 gap-4">
                  <p className="text-sm text-stone-400">Modifier l'offre publique du restaurant et rafraîchir la carte des menus.</p>
                  <button 
                    onClick={() => handleEditOrCreatePlat(null)}
                    className="bg-gold-400 hover:bg-gold-500 text-luxury-black font-semibold text-xs uppercase px-5 py-3 rounded-lg shrink-0"
                  >
                    Ajouter une Création
                  </button>
                </div>

                <div className="bg-luxury-dark rounded-3xl border border-gold-400/15 p-6 overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm border-collapse">
                      <thead>
                        <tr className="border-b border-gold-400/10 text-stone-400 uppercase text-[10px] tracking-widest">
                          <th className="py-4 px-3">Visuel</th>
                          <th className="py-4 px-3">Titre</th>
                          <th className="py-4 px-3">Catégorie</th>
                          <th className="py-4 px-3">Tarif (€)</th>
                          <th className="py-4 px-3 text-right">Actions de Direction</th>
                        </tr>
                      </thead>
                      <tbody>
                        {plats.map(plat => (
                          <tr key={plat.id} className="border-b border-gold-400/5 hover:bg-luxury-black/40">
                            <td className="py-3 px-3">
                              <img src={plat.image} alt={plat.nom} className="w-12 h-12 object-cover rounded-lg" />
                            </td>
                            <td className="py-3 px-3 font-medium">
                              <h4 className="font-semibold text-base">{plat.nom}</h4>
                              <p className="text-xs text-stone-500 truncate max-w-sm">{plat.description}</p>
                            </td>
                            <td className="py-3 px-3">
                              <span className="text-xs uppercase tracking-wider text-gold-400">{plat.categorie}</span>
                            </td>
                            <td className="py-3 px-3 font-serif font-bold text-lg">{plat.prix}€</td>
                            <td className="py-3 px-3 text-right space-x-2">
                              <button 
                                onClick={() => handleEditOrCreatePlat(plat)}
                                className="px-3.5 py-1.5 bg-gold-400/10 text-gold-400 hover:bg-gold-400 hover:text-luxury-black text-xs font-semibold rounded transition-colors"
                              >
                                Éditer
                              </button>
                              <button 
                                onClick={() => handleDeletePlat(plat.id)}
                                className="px-3.5 py-1.5 bg-red-500/10 text-red-400 hover:bg-red-550 hover:text-white text-xs font-semibold rounded transition-all"
                              >
                                Retirer
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* SECTION ADMIN : GESTION DES COMMANDES (Suivi de statut) */}
            {adminSection === 'commandes' && (
              <div className="bg-luxury-dark rounded-3xl p-6 border border-gold-400/10 space-y-6">
                <p className="text-sm text-stone-400">
                  Modifiez le statut d'acheminement ci-dessous pour modifier la frise active du client de manière immédiate.
                </p>
                
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm border-collapse">
                    <thead>
                      <tr className="border-b border-gold-400/10 text-stone-400 uppercase text-[10px] tracking-widest">
                        <th className="py-4 px-3">Réf</th>
                        <th className="py-4 px-3">Client d'Exception</th>
                        <th className="py-4 px-3">Adresse de livraison</th>
                        <th className="py-4 px-3">Montant</th>
                        <th className="py-4 px-3">État actuel</th>
                        <th className="py-4 px-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {commandes.map(c => (
                        <tr key={c.id} className="border-b border-gold-400/5 hover:bg-luxury-black/40">
                          <td className="py-4 px-3 font-serif text-gold-300 font-bold">#{c.id}</td>
                          <td className="py-4 px-3">
                            <span className="font-semibold block">{c.clientNom}</span>
                            <span className="text-xs text-stone-500">{c.clientTelephone}</span>
                          </td>
                          <td className="py-4 px-3 text-stone-400 text-xs truncate max-w-[200px]">{c.clientAdresse}</td>
                          <td className="py-4 px-3 font-semibold">{c.total}€</td>
                          <td className="py-4 px-3">
                            <select 
                              value={c.status}
                              onChange={e => updateCommandeStatus(c.id, e.target.value as Commande['status'])}
                              className="bg-luxury-black border border-gold-400/20 text-gold-300 text-xs rounded px-2.5 py-1.5 outline-none focus:border-gold-400"
                            >
                              <option value="En préparation">1. En préparation</option>
                              <option value="Emballage">2. Emballage sous cloche</option>
                              <option value="En route">3. En route</option>
                              <option value="Livrée">4. Livrée chez le client</option>
                            </select>
                          </td>
                          <td className="py-4 px-3 text-right space-x-2">
                            <button 
                              onClick={() => setSelectedAdminOrder(c)}
                              className="px-2.5 py-1.5 border border-gold-400/25 hover:border-gold-400 text-gold-300 rounded"
                              title="Voir le reçu détaillé"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            <button 
                              onClick={() => handleDeleteCommande(c.id)}
                              className="px-2.5 py-1.5 bg-red-500/10 text-red-400 hover:bg-red-650 rounded"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* SECTION ADMIN : SUIVI DES RESERVATIONS */}
            {adminSection === 'reservations' && (
              <div className="bg-luxury-dark rounded-3xl p-6 border border-gold-400/10">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm border-collapse">
                    <thead>
                      <tr className="border-b border-gold-400/10 text-stone-400 uppercase text-[10px] tracking-widest">
                        <th className="py-4 px-3">Réf</th>
                        <th className="py-4 px-3">Client</th>
                        <th className="py-4 px-3">Date & Heure</th>
                        <th className="py-4 px-3">Pers.</th>
                        <th className="py-4 px-3">Occasion</th>
                        <th className="py-4 px-3">Instructions secrètes</th>
                        <th className="py-4 px-3">Statut administratif</th>
                        <th className="py-4 px-3 text-right">Éliminer</th>
                      </tr>
                    </thead>
                    <tbody>
                      {reservations.map(r => (
                        <tr key={r.id} className="border-b border-gold-400/5 hover:bg-luxury-black/40">
                          <td className="py-4 px-3 text-gold-300 font-bold">#{r.id}</td>
                          <td className="py-4 px-3">
                            <span className="font-semibold block">{r.clientNom}</span>
                            <span className="text-xs text-stone-500">{r.clientEmail}</span>
                          </td>
                          <td className="py-4 px-3 font-serif font-medium">{r.date} à <strong className="text-gold-300">{r.heure}</strong></td>
                          <td className="py-4 px-3 text-center font-bold">{r.personnes}</td>
                          <td className="py-4 px-3">
                            <span className="text-xs italic">{r.occasion || 'K-Repas'}</span>
                          </td>
                          <td className="py-4 px-3 text-stone-400 text-xs italic truncate max-w-[150px]">{r.notes || "N/A"}</td>
                          <td className="py-4 px-3">
                            <select
                              value={r.status}
                              onChange={e => updateReservationStatus(r.id, e.target.value as Reservation['status'])}
                              className="bg-luxury-black border border-gold-400/20 text-gold-300 text-xs rounded px-2 py-1 outline-none"
                            >
                              <option value="Confirmée">Confirmée</option>
                              <option value="En attente">En attente</option>
                              <option value="Annulée">Annulée</option>
                            </select>
                          </td>
                          <td className="py-4 px-3 text-right">
                            <button 
                              onClick={() => handleDeleteReservation(r.id)}
                              className="p-2 bg-red-500/10 text-red-400 hover:bg-red-650 rounded"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* SECTION ADMIN : REGISTRE DES CLIENTS */}
            {adminSection === 'clients' && (
              <div className="bg-luxury-dark rounded-3xl p-6 border border-gold-400/10">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm border-collapse">
                    <thead>
                      <tr className="border-b border-gold-400/10 text-stone-400 uppercase text-[10px] tracking-widest">
                        <th className="py-4 px-3">Nom</th>
                        <th className="py-4 px-3">Adresse électronique</th>
                        <th className="py-4 px-3">Téléphone</th>
                        <th className="py-4 px-3">Lieux / Adresse habituelle</th>
                        <th className="py-4 px-3">Catégorie client</th>
                      </tr>
                    </thead>
                    <tbody>
                      {/* Extrait d'emails uniques */}
                      {Array.from(new Set([
                        ...commandes.map(c => JSON.stringify({ nom: c.clientNom, email: c.clientEmail, tel: c.clientTelephone, adr: c.clientAdresse })),
                        ...reservations.map(r => JSON.stringify({ nom: r.clientNom, email: r.clientEmail, tel: r.clientTelephone, adr: "N/A - Réservation Table" }))
                      ])).map((cliRaw, idx) => {
                        const cli = JSON.parse(cliRaw);
                        return (
                          <tr key={idx} className="border-b border-gold-400/5 hover:bg-luxury-black/40">
                            <td className="py-4 px-3 font-semibold text-luxury-cream">{cli.nom}</td>
                            <td className="py-4 px-3">{cli.email}</td>
                            <td className="py-4 px-3 text-stone-400">{cli.tel}</td>
                            <td className="py-4 px-3 text-xs text-stone-500">{cli.adr}</td>
                            <td className="py-4 px-3">
                              <span className="px-2.5 py-1 bg-amber-500/10 text-amber-400 text-[10px] uppercase tracking-wider font-extrabold border border-amber-500/20 rounded">
                                VIP Privilege
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* SECTION ADMIN : TESTIMONIALS */}
            {adminSection === 'testimonials' && (
              <div className="bg-luxury-dark rounded-3xl p-6 border border-gold-400/10">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm border-collapse">
                    <thead>
                      <tr className="border-b border-gold-400/10 text-stone-400 uppercase text-[10px] tracking-widest">
                        <th className="py-4 px-3">Auteur</th>
                        <th className="py-4 px-3">Note étoiles</th>
                        <th className="py-4 px-3">Commentaires critiques</th>
                        <th className="py-4 px-3">Date</th>
                        <th className="py-4 px-3 text-right">Modérer</th>
                      </tr>
                    </thead>
                    <tbody>
                      {testimonials.map(t => (
                        <tr key={t.id} className="border-b border-gold-400/5 hover:bg-luxury-black/40">
                          <td className="py-4 px-3 font-semibold">{t.auteur}</td>
                          <td className="py-4 px-3 text-gold-400">{'★'.repeat(t.note)}</td>
                          <td className="py-4 px-3 text-stone-300 text-xs italic truncate max-w-sm">"{t.texte}"</td>
                          <td className="py-4 px-3 text-stone-500 text-xs">{t.date}</td>
                          <td className="py-4 px-3 text-right">
                            <button 
                              onClick={() => handleDeleteTestimonial(t.id)}
                              className="px-3.5 py-1.5 bg-red-500/10 text-red-400 hover:bg-red-650 rounded text-xs uppercase"
                            >
                              Retirer des Publications
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

          </main>

          {/* --- MODAL DETAILED ORDER (ADMIN) --- */}
          <AnimatePresence>
            {selectedAdminOrder && (
              <motion.div 
                id="admin-order-modal"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 bg-luxury-black/85 backdrop-blur-sm flex items-center justify-center p-6"
              >
                <div className="bg-luxury-dark border border-gold-400/30 rounded-3xl max-w-lg w-full p-6 space-y-6 shadow-2xl relative">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-xs uppercase tracking-widest text-gold-400">Reçu Officiel</span>
                      <h3 className="font-serif text-2xl text-luxury-cream">Commande #{selectedAdminOrder.id}</h3>
                    </div>
                    <button 
                      onClick={() => setSelectedAdminOrder(null)}
                      className="text-stone-400 hover:text-gold-400 p-1"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="bg-luxury-black p-4 rounded-xl border border-gold-400/5 text-xs text-stone-300 space-y-2">
                    <p><strong>Bénéficiaire :</strong> {selectedAdminOrder.clientNom}</p>
                    <p><strong>Email :</strong> {selectedAdminOrder.clientEmail}</p>
                    <p><strong>Téléphone :</strong> {selectedAdminOrder.clientTelephone}</p>
                    <p><strong>Lieux de livraison :</strong> {selectedAdminOrder.clientAdresse}</p>
                    <p><strong>Date d'enregistrement :</strong> {selectedAdminOrder.date}</p>
                  </div>

                  <div className="space-y-3">
                    <h4 className="text-xs uppercase tracking-widest text-gold-400 font-bold">Articles facturés</h4>
                    <div className="space-y-2 max-h-48 overflow-y-auto pr-2">
                      {selectedAdminOrder.items.map((it, idx) => (
                        <div key={idx} className="flex justify-between text-sm py-1.5 border-b border-gold-400/5 last:border-0">
                          <span>{it.qty}x {it.nom}</span>
                          <span className="font-serif font-semibold text-gold-300">{it.prix * it.qty}€</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="border-t border-gold-400/20 pt-4 flex justify-between items-center">
                    <span className="text-xs uppercase text-stone-400">Montant Facturé</span>
                    <span className="font-serif text-2xl font-black text-gold-300">{selectedAdminOrder.total}€</span>
                  </div>

                  <div className="pt-2">
                    <button 
                      onClick={() => setSelectedAdminOrder(null)}
                      className="w-full py-3 bg-gold-400 text-luxury-black font-semibold uppercase text-xs rounded-xl"
                    >
                      Fermer le Reçu
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* --- MODAL AJOUT/MAJ PLAT (ADMIN) --- */}
          <AnimatePresence>
            {isPlatModalOpen && editingPlat && (
              <motion.div 
                id="plat-edit-modal"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 bg-luxury-black/80 backdrop-blur-sm flex items-center justify-center p-6"
              >
                <div className="bg-luxury-dark border border-gold-400/30 rounded-3xl max-w-xl w-full p-6 space-y-6 shadow-2xl">
                  <div className="flex justify-between items-center">
                    <h3 className="font-serif text-2xl text-gold-300">
                      {editingPlat.id === 0 ? "Création Signature d'un Plat" : "Modification de Plat d'Exception"}
                    </h3>
                    <button onClick={() => setIsPlatModalOpen(false)} className="text-stone-400 hover:text-gold-400"><X className="w-5 h-5" /></button>
                  </div>

                  <form onSubmit={savePlat} className="space-y-4">
                    <div>
                      <label className="block text-xs uppercase text-gold-400 tracking-wider mb-1.5">Nom de la Création</label>
                      <input 
                        type="text" 
                        required
                        value={editingPlat.nom}
                        onChange={e => setEditingPlat(prev => ({ ...prev!, nom: e.target.value }))}
                        className="w-full bg-luxury-black border border-gold-400/10 focus:border-gold-400 rounded-xl px-4 py-3 outline-none"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs uppercase text-gold-400 tracking-wider mb-1.5">Tarif unitaire (€)</label>
                        <input 
                          type="number" 
                          required
                          min="5"
                          value={editingPlat.prix}
                          onChange={e => setEditingPlat(prev => ({ ...prev!, prix: Number(e.target.value) }))}
                          className="w-full bg-luxury-black border border-gold-400/10 focus:border-gold-400 rounded-xl px-4 py-3 outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs uppercase text-gold-400 tracking-wider mb-1.5">Catégorie d'Assiette</label>
                        <select 
                          value={editingPlat.categorie}
                          onChange={e => setEditingPlat(prev => ({ ...prev!, categorie: e.target.value as Plat['categorie'] }))}
                          className="w-full bg-luxury-black border border-gold-400/10 focus:border-gold-400 rounded-xl px-4 py-3 outline-none text-sm"
                        >
                          <option value="Entrée">Entrée</option>
                          <option value="Plat">Plat Principal</option>
                          <option value="Dessert">Dessert Signature</option>
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs uppercase text-gold-400 tracking-wider mb-1.5">Description Gustative</label>
                      <textarea 
                        rows={3}
                        required
                        value={editingPlat.description}
                        onChange={e => setEditingPlat(prev => ({ ...prev!, description: e.target.value }))}
                        className="w-full bg-luxury-black border border-gold-400/10 focus:border-gold-400 rounded-xl px-4 py-3 text-sm outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs uppercase text-gold-400 tracking-wider mb-1.5">URL de l'image de prestige</label>
                      <input 
                        type="text" 
                        required
                        value={editingPlat.image}
                        onChange={e => setEditingPlat(prev => ({ ...prev!, image: e.target.value }))}
                        className="w-full bg-luxury-black border border-gold-400/10 focus:border-gold-400 rounded-xl px-4 py-3 text-xs outline-none"
                      />
                    </div>

                    <div className="flex justify-end gap-3 pt-4">
                      <button 
                        type="button" 
                        onClick={() => setIsPlatModalOpen(false)}
                        className="border border-gold-400/10 hover:border-gold-400/30 text-gold-300 px-6 py-3 rounded-xl uppercase text-xs font-semibold"
                      >
                        Annuler
                      </button>
                      <button 
                        type="submit" 
                        className="bg-gold-400 hover:bg-gold-500 text-luxury-black px-6 py-3 rounded-xl uppercase text-xs font-semibold"
                      >
                        Enregistrer
                      </button>
                    </div>
                  </form>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

        </div>
      )}

    </div>
  );
}
