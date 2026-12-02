'use client';

import { useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { VillageLogoInfo } from '@/lib/types';
import { doc } from 'firebase/firestore';
import Image from 'next/image';
import { Mountain } from "lucide-react";
import { Skeleton } from './ui/skeleton';
import { useVillageIdentity } from '@/lib/village-identity';

export function Logo() {
  const firestore = useFirestore();
  const { identity } = useVillageIdentity();
  const logoRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return doc(firestore, 'villageLogo', 'default');
  }, [firestore]);

  const { data: logoData, isLoading } = useDoc<VillageLogoInfo>(logoRef, { suppressGlobalError: true });

  return (
    <div className="flex items-center gap-3">
      {isLoading ? (
        <Skeleton className="h-9 w-9 rounded-xl" />
      ) : logoData?.logoImageUrl ? (
        <Image
          src={logoData.logoImageUrl}
          alt={`Logo ${identity.sebutanDesa} ${identity.namaDesa}`}
          width={36}
          height={36}
          className="h-9 w-9 object-contain"
        />
      ) : (
        <div className="h-9 w-9 bg-[#0E7490] rounded-xl flex items-center justify-center text-white shadow-lg shadow-[#0E7490]/25">
          <Mountain className="h-5 w-5" />
        </div>
      )}
      <div className="flex flex-col">
        <span className="text-xs sm:text-sm font-hero font-extrabold leading-tight uppercase tracking-[0.12em]">
          {identity.sebutanDesa.toUpperCase()} {identity.namaDesa.toUpperCase()}
        </span>
        <span className="text-[9.5px] font-hero font-semibold text-cyan-400 uppercase tracking-[0.18em] mt-0.5">
          {identity.namaKecamatan.toUpperCase()} • {identity.namaKabupaten.toUpperCase()}
        </span>
      </div>
    </div>
  );
}
