'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { storage } from '@/lib/storage';
import DemandMap from '@/components/DemandMap';

export default function AuthorityDemandMap() {
  const router = useRouter();
  const session = storage.getSession();

  useEffect(() => {
    if (!session || session.role !== 'authority') {
      router.push('/location?role=authority');
    }
  }, [session, router]);

  if (!session || session.role !== 'authority') return null;

  return <DemandMap userLocation={session.location} onBack={() => router.push('/authority/dashboard')} />;
}




