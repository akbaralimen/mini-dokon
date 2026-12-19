import { Redirect, useLocalSearchParams } from 'expo-router';
import { ProductForm } from '@/components/product-form';
import { useAuth } from '@/lib/auth-context';

// Mahsulotni tahrirlash — faqat admin uchun
export default function EditScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  // Tahrirlash — faqat admin uchun (asosiy himoya serverda: 403)
  if (user?.role !== 'admin') return <Redirect href="/" />;
  return <ProductForm id={id} />;
}
