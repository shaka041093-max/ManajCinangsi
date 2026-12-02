'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { useMemoFirebase, useCollection, useFirestore } from '@/firebase';
import { collection, query, orderBy, limit } from 'firebase/firestore';
import {
  ArrowRight,
  MessageCircle,
  Sprout,
  UtensilsCrossed,
  Palette,
  Leaf,
  Layers,
} from 'lucide-react';
import { ProductUmkm } from '@/lib/types';
import { PresentationSheet } from './PresentationSheet';
import {
  staggerContainer,
  cardFadeUp,
  VIEWPORT_ONCE,
  SPRING_TACTILE,
} from './motion-variants';

export const UMKM_CATEGORIES = [
  { id: 'all', label: 'Semua Komoditas', shortLabel: 'Semua', icon: Layers },
  { id: 'pertanian', label: 'Pertanian & Pangan', shortLabel: 'Pertanian', icon: Sprout },
  { id: 'kuliner', label: 'Kuliner & Olahan', shortLabel: 'Kuliner', icon: UtensilsCrossed },
  { id: 'kriya', label: 'Kerajinan & Kriya', shortLabel: 'Kriya', icon: Palette },
  { id: 'herbal', label: 'Sehat & Herbal', shortLabel: 'Herbal', icon: Leaf },
];

const DEFAULT_UMKM_PRODUCTS: ProductUmkm[] = [
  {
    id: 'beras-organik',
    name: 'Beras Organik Pandan Wangi',
    businessName: 'Gapoktan Sri Makmur',
    category: 'Pertanian & Pangan',
    owner: 'Bpk. Supardi',
    price: 78000,
    priceUnit: '5 kg',
    badge: 'ORGANIK RESMI',
    phone: '081234567890',
    description:
      'Beras pandan wangi pulen alami tanpa pestisida kimia dari sawah irigasi Desa Cinangsi.',
    imageUrl:
      'https://images.unsplash.com/photo-1586201375761-83865001e31c?q=80&w=800&auto=format&fit=crop',
  },
  {
    id: 'bawang-merah',
    name: 'Bawang Merah Panen Segar',
    businessName: 'Poktan Sumber Rejeki',
    category: 'Pertanian & Pangan',
    owner: 'Bpk. Kasmadi',
    price: 32000,
    priceUnit: 'kg',
    badge: 'PANEN SEGAR',
    phone: '081234567895',
    description:
      'Bawang merah umbi padat dengan aroma tajam segar dipanen langsung dari ladang tanah subur Cinangsi.',
    imageUrl:
      'https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?q=80&w=800&auto=format&fit=crop',
  },
  {
    id: 'kopi-robusta',
    name: 'Kopi Robusta Sangrai Cinangsi',
    businessName: 'Kopi Lereng Cinangsi',
    category: 'Kuliner & Olahan',
    owner: 'Ibu Rahayu',
    price: 45000,
    priceUnit: '250 gr',
    badge: 'BEST SELLER',
    phone: '081234567891',
    description:
      'Biji kopi pilihan dipetik merah dan disangrai dengan profil medium-dark, beraroma harum dan pekat khas desa.',
    imageUrl:
      'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?q=80&w=800&auto=format&fit=crop',
  },
  {
    id: 'keripik-tempe',
    name: 'Keripik Tempe Renyah Gurih',
    businessName: 'Camilan Gurih Barokah',
    category: 'Kuliner & Olahan',
    owner: 'Ibu Siti Aminah',
    price: 18000,
    priceUnit: 'pouch 200gr',
    badge: 'RESEP KELUARGA',
    phone: '081234567894',
    description:
      'Keripik tempe dengan racikan bumbu rempah tradisional ketumbar dan bawang, digoreng garing renyah tidak berminyak.',
    imageUrl:
      'https://images.unsplash.com/photo-1566478989037-eec170784d0b?q=80&w=800&auto=format&fit=crop',
  },
  {
    id: 'anyaman-bambu',
    name: 'Kerajinan Anyaman Bambu & Besek',
    businessName: 'Sentra Bambu Kreatif',
    category: 'Kerajinan & Kriya',
    owner: 'Bpk. Wardoyo',
    price: 35000,
    priceUnit: 'set',
    badge: 'KERAJINAN TANGAN',
    phone: '081234567892',
    description:
      'Wadah serbaguna ramah lingkungan dari bambu apus pilihan hasil kreasi pengrajin terampil warga desa.',
    imageUrl:
      'https://images.unsplash.com/photo-1590736969955-71cc94801759?q=80&w=800&auto=format&fit=crop',
  },
  {
    id: 'madu-murni',
    name: 'Madu Murni Nektar Bunga Alami',
    businessName: 'Peternakan Lebah Rimba',
    category: 'Komoditas Sehat & Herbal',
    owner: 'H. Sudarmanto',
    price: 95000,
    priceUnit: 'botol 500ml',
    badge: '100% ALAMI',
    phone: '081234567893',
    description:
      'Madu murni hasil budidaya lebah tanpa pemanis buatan, kaya akan enzim dan antioksidan untuk stamina keluarga.',
    imageUrl:
      'https://images.unsplash.com/photo-1587049352846-4a222e784d38?q=80&w=800&auto=format&fit=crop',
  },
  {
    id: 'tas-jali',
    name: 'Tas Anyaman Anyar Eco-Craft',
    businessName: 'Kriya Warga Cinangsi',
    category: 'Kerajinan & Kriya',
    owner: 'Ibu Ningsih',
    price: 48000,
    priceUnit: 'pcs',
    badge: 'PRODUK KREATIF',
    phone: '081234567896',
    description:
      'Tas belanja dan fesyen anyaman modern, kokoh tahan air dan berdaya guna tinggi.',
    imageUrl:
      'https://images.unsplash.com/photo-1544816155-12df9643f363?q=80&w=800&auto=format&fit=crop',
  },
  {
    id: 'jamu-empon',
    name: 'Sari Jahe Merah & Temulawak Instan',
    businessName: 'Herbal Alami Cinangsi',
    category: 'Komoditas Sehat & Herbal',
    owner: 'Ibu Sulastri',
    price: 28000,
    priceUnit: 'pouch 250gr',
    badge: 'MINUMAN SEHAT',
    phone: '081234567897',
    description:
      'Serbuk herbal jahe merah berpadu temulawak murni untuk daya tahan tubuh, praktis tinggal seduh air hangat.',
    imageUrl:
      'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?q=80&w=800&auto=format&fit=crop',
  },
];

const formatPrice = (price?: number | string) => {
  if (!price) return '0';
  const num = typeof price === 'number' ? price : Number(price);
  return isNaN(num) ? '0' : num.toLocaleString('id-ID');
};

const matchCategory = (product: ProductUmkm, targetCategoryId: string) => {
  if (targetCategoryId === 'all') return true;
  const cat = (product.category || '').toLowerCase();
  const name = (product.name || '').toLowerCase();
  const desc = (product.description || '').toLowerCase();
  const combined = `${cat} ${name} ${desc}`;

  if (targetCategoryId === 'pertanian') {
    return /tani|kebun|pangan|beras|bawang|panen/.test(combined);
  }
  if (targetCategoryId === 'kuliner') {
    return /kuliner|olahan|kopi|tempe|camilan|makan|sambal|minum/.test(combined);
  }
  if (targetCategoryId === 'kriya') {
    return /kriya|rajin|bambu|anyam|tas|tangan|kayu|batu/.test(combined);
  }
  if (targetCategoryId === 'herbal') {
    return /sehat|herbal|madu|jamu|alami|jahe|obat/.test(combined);
  }
  return true;
};

export function UmkmSection() {
  const firestore = useFirestore();
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const productsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'katalogProduk'), orderBy('createdAt', 'desc'), limit(15));
  }, [firestore]);

  const { data: remoteProducts } = useCollection<ProductUmkm>(productsQuery, {
    suppressGlobalError: true,
  });

  const allAvailableProducts = useMemo(() => {
    if (remoteProducts && remoteProducts.length > 0) {
      const combined: (ProductUmkm & { badge?: string })[] = remoteProducts.map((item) => ({
        ...item,
        badge: item.badge || item.category || 'PRODUK DESA',
      }));
      DEFAULT_UMKM_PRODUCTS.forEach((def) => {
        if (combined.length < 8 && !combined.some((c) => c.id === def.id)) {
          combined.push(def);
        }
      });
      return combined;
    }
    return DEFAULT_UMKM_PRODUCTS;
  }, [remoteProducts]);

  const filteredProducts = useMemo(() => {
    const matched = allAvailableProducts.filter((p) => matchCategory(p, selectedCategory));
    return (matched.length > 0 ? matched : allAvailableProducts).slice(0, 4);
  }, [allAvailableProducts, selectedCategory]);

  return (
    <PresentationSheet
      id="umkm-desa"
      sectionNumber="08"
      deckLabel="Etalase UMKM"
      variant="ocean"
      silhouette="village"
    >
      {/* Header Tema Biru Ocean Teal dengan Siluet */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
        <div>
          <h2 className="font-hero font-bold text-2xl sm:text-3xl lg:text-[34px] tracking-tight text-white leading-tight">
            Etalase Produk <span className="text-[#f4c430]">UMKM &amp; Ekonomi Kreatif</span>
          </h2>
          <p className="mt-1 font-hero text-xs sm:text-sm text-cyan-100/85">
            Dukung kemandirian ekonomi warga melalui produk pertanian, kuliner, kriya, dan herbal unggulan Desa Cinangsi
          </p>
        </div>
        <Link
          href="/umkm-dan-industri-kreatif/"
          className="inline-flex items-center gap-2 self-start sm:self-auto px-4 py-2 rounded-full bg-white/15 hover:bg-[#f4c430] text-white hover:text-[#061E2B] border border-white/25 font-hero text-xs font-semibold transition-all"
        >
          <span>Katalog Lengkap</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* 4 Kartu Produk UMKM Putih Bersih di atas Tema Biru */}
      <AnimatePresence mode="wait">
        <motion.div
          key={selectedCategory}
          variants={staggerContainer(0.07, 0.03)}
          initial="hidden"
          animate="visible"
          exit={{ opacity: 0 }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-5"
        >
          {filteredProducts.map((product, idx) => {
            const cleanPhone = (product.phone || '081234567890').replace(/[^0-9]/g, '');
            const waPhone = cleanPhone.startsWith('0') ? `62${cleanPhone.slice(1)}` : cleanPhone;
            const waUrl = `https://wa.me/${waPhone}?text=${encodeURIComponent(
              `Halo ${product.businessName || product.owner || 'UMKM Desa Cinangsi'}, saya tertarik memesan produk "${product.name}". Apakah masih tersedia?`
            )}`;

            return (
              <motion.div
                key={product.id || idx}
                variants={cardFadeUp}
                whileHover={{ y: -6 }}
                transition={SPRING_TACTILE}
                className="group rounded-[22px] bg-white dark:bg-[#0d1c2b] border border-white/80 dark:border-white/15 p-3.5 shadow-[0_14px_34px_rgba(3,20,30,0.26)] flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-800 mb-3">
                    <Image
                      src={product.imageUrl || DEFAULT_UMKM_PRODUCTS[idx % DEFAULT_UMKM_PRODUCTS.length].imageUrl || ''}
                      alt={product.name}
                      fill
                      sizes="(max-width: 768px) 92vw, 25vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                      unoptimized
                    />
                    <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-[#061E2B]/85 backdrop-blur-md text-white font-hero text-[9.5px] font-bold uppercase tracking-wider">
                      {product.badge || product.category || 'UMKM'}
                    </span>
                  </div>

                  <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0E7490] dark:text-cyan-400 block truncate">
                    {product.businessName || product.owner || 'UMKM Cinangsi'}
                  </span>
                  <h3 className="font-hero font-bold text-sm text-[#061E2B] dark:text-white line-clamp-1 mt-0.5">
                    {product.name}
                  </h3>
                  <p className="font-hero text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mt-1 leading-relaxed">
                    {product.description}
                  </p>
                </div>

                <div className="pt-2.5 border-t border-slate-100 dark:border-white/10 flex items-center justify-between gap-2">
                  <div>
                    <span className="font-hero font-extrabold text-sm text-[#061E2B] dark:text-white">
                      Rp {formatPrice(product.price)}
                    </span>
                    {product.priceUnit && (
                      <span className="font-hero text-[10px] text-slate-500 dark:text-slate-400 ml-1">
                        / {product.priceUnit}
                      </span>
                    )}
                  </div>
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#0E7490] hover:bg-[#061E2B] text-white font-hero text-[10.5px] font-bold transition-colors shrink-0"
                  >
                    <MessageCircle className="h-3 w-3" />
                    <span>Pesan</span>
                  </a>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      </AnimatePresence>

      {/* Dark Marine Navy Category Filter Strip */}
      <div className="rounded-2xl bg-[#061E2B]/85 backdrop-blur-md border border-white/15 p-3.5 sm:p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <span className="font-mono text-[10.5px] font-bold uppercase tracking-[0.16em] text-cyan-200 px-1 shrink-0">
          Filter Komoditas
        </span>
        <div className="flex flex-wrap items-center gap-2">
          {UMKM_CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const isActive = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full font-hero text-[11px] font-semibold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#f4c430] text-[#061E2B] shadow-sm'
                    : 'bg-white/10 text-white/90 hover:bg-white/20'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{cat.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </div>
    </PresentationSheet>
  );
}
