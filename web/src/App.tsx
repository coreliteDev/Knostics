import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import StoreList from './pages/StoreList';
import StoreDetail from './pages/StoreDetail';
import ProductList from './pages/ProductList';
import ProductDetail from './pages/ProductDetail';

function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<StoreList />} />
        <Route path="/stores/:id" element={<StoreDetail />} />
        <Route path="/products" element={<ProductList />} />
        <Route path="/products/new" element={<ProductDetail />} />
        <Route path="/products/:id" element={<ProductDetail />} />
      </Routes>
    </Layout>
  );
}

export default App;
