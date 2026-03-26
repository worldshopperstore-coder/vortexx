'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { api } from '@/services/api';
import { ChannelList } from '@/components/layout/ChannelList';

export default function ServerPage() {
  const { serverId } = useParams<{ serverId: string }>();
  const [redirecting, setRedirecting] = useState(false);

  useEffect(() => {
    if (!serverId || redirecting) return;
    let cancelled = false;
    api.get(`/servers/${serverId}`).then(({ data }) => {
      if (cancelled) return;
      const channels = data?.channels ?? [];
      const firstText = channels.find((c: any) => c.type === 'TEXT');
      const target = firstText || channels[0];
      if (target) {
        setRedirecting(true);
        window.location.replace(`/channels/${serverId}/${target.id}`);
      }
    });
    return () => { cancelled = true; };
  }, [serverId, redirecting]);

  return <ChannelList />;
}
