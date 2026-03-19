import { AuthProvider } from '../context/AuthContext';
import { WSProvider } from '../context/WSContext';
import Layout from '../components/Layout';

import '../styles/globals.css';

export default function App({ Component, pageProps }) {
  return (
    <AuthProvider>
      <WSProvider>
        <Layout>
          <Component {...pageProps} />
        </Layout>
      </WSProvider>
    </AuthProvider>
  );
}
