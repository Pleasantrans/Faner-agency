import { redirect } from 'next/navigation';

export default function RootPage() {
  // Redirect to HT landing page by default
  redirect('/ht');
}

