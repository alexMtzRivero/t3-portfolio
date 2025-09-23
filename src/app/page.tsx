import {redirect} from 'next/navigation';
 
// Generate static params for root page
export async function generateStaticParams() {
  return [];
}

// This page only renders when the app is built statically (output: 'export')
export default function RootPage() {
  redirect('/en');
}