import { Redirect } from 'expo-router';
import { ProductForm } from '@/components/product-form';
import { useAuth } from '@/lib/auth-context';

// Yangi mahsulot qo‘shish — faqat admin uchun, boshqalar bosh sahifaga qaytariladi
export default function AddScreen() {
  const { user } = useAuth();
  // Mahsulot qo‘shish — faqat admin uchun (asosiy himoya serverda: 403)
  if (user?.role !== 'admin') return <Redirect href="/" />;
  return <ProductForm />;
}
