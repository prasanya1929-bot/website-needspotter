'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { storage } from '@/lib/storage';
import DemandMap from '@/components/DemandMap';

export default function CitizenDemandMap() {
  const router = useRouter();
  const session = storage.getSession();

  useEffect(() => {
    if (!session || session.role !== 'citizen') {
      router.push('/location?role=citizen');
    }
  }, [session, router]);

  if (!session || session.role !== 'citizen') return null;

  return <DemandMap userLocation={session.location} onBack={() => router.push('/citizen/dashboard')} />;
}




