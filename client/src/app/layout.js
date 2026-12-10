import { Plus_Jakarta_Sans } from 'next/font/google';
import { Toaster } from 'react-hot-toast';
import 'leaflet/dist/leaflet.css';
import './globals.css';
import { ThemeProvider } from '@/components/providers/ThemeProvider';
import { AuthProvider } from '@/components/providers/AuthProvider';
import { CompareProvider } from '@/components/providers/CompareProvider';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import CompareBar from '@/components/common/CompareBar';

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-jakarta',
  weight: ['400', '500', '600', '700', '800'],
});

export const metadata = {
  title: 'RentIndore — Find. Match. Rent. in Indore',
  description:
    'A Smarter Way to Find Home in Indore. Zero-brokerage verified PGs, Flats, Rooms & Hostels with AI-inspired Smart Match scoring.',
  robots: {
    index: false,
    follow: false,
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={jakarta.variable} suppressHydrationWarning>
      <body className="font-sans min-h-screen flex flex-col">
        <ThemeProvider>
          <AuthProvider>
            <CompareProvider>
              <Navbar />
              <main className="flex-1">{children}</main>
              <Footer />
              <CompareBar />
              <Toaster
                position="top-right"
                toastOptions={{
                  duration: 3200,
                  style: {
                    borderRadius: '14px',
                    background: '#0B2545',
                    color: '#FFFFFF',
                    fontSize: '13px',
                    fontWeight: 600,
                  },
                }}
              />
            </CompareProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
