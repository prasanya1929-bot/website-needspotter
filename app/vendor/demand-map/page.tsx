'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { storage } from '@/lib/storage';
import DemandMap from '@/components/DemandMap';

export default function VendorDemandMap() {
  const router = useRouter();
  const session = storage.getSession();

  useEffect(() => {
    if (!session || session.role !== 'vendor') {
      router.push('/location?role=vendor');
    }
  }, [session, router]);

  if (!session || session.role !== 'vendor') return null;

  return <DemandMap userLocation={session.location} onBack={() => router.push('/vendor/dashboard')} />;
}




