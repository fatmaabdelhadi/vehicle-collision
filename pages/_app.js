import '../styles/globals.css';
import Head from 'next/head';
import { useEffect } from 'react';

function MyApp({ Component, pageProps }) {
  useEffect(() => {
    // Suppress React DevTools profile errors
    if (typeof window !== 'undefined') {
      const originalError = console.error;
      console.error = (...args) => {
        if (
          args[0]?.includes?.('profile') ||
          args[0]?.includes?.('onUpdate-profile')
        ) {
          return; // Suppress profile errors
        }
        originalError(...args);
      };
    }
  }, []);

  return (
    <>
      <Head>
        <title>Vehicle Collisions Dashboard</title>
        <meta name="description" content="Interactive dashboard for exploring vehicle collision data in NYC" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>
      <Component {...pageProps} />
    </>
  );
}

export default MyApp;

