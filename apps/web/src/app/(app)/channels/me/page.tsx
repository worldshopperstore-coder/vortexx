'use client';

import { DMList } from '@/components/layout/DMList';
import { FriendsPage } from '@/features/friends/FriendsPage';

export default function DMHomePage() {
  return (
    <>
      <DMList />
      <FriendsPage />
    </>
  );
}
