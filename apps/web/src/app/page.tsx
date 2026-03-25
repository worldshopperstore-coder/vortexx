import { redirect } from 'next/navigation';

// Root page: redirect to app or login
export default function HomePage() {
  redirect('/channels/me');
}
