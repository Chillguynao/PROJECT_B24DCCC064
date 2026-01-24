import { useModel as useUmiModel } from 'umi';

export interface Product {
  id: number;
  name: string;
  price: number;
  quantity: number;
}

const initialProducts: Product[] = [
  { id: 1, name: 'Laptop Dell XPS 13', price: 25000000, quantity: 10 },
  { id: 2, name: 'iPhone 15 Pro Max', price: 30000000, quantity: 15 },
  { id: 3, name: 'Samsung Galaxy S24', price: 22000000, quantity: 20 },
  { id: 4, name: 'iPad Air M2', price: 18000000, quantity: 12 },
  { id: 5, name: 'MacBook Air M3', price: 28000000, quantity: 8 },
];

export default function useProductModel() {
  const [products, setProducts] = (window as any).__productState || [initialProducts, () => {}];
  
  const addProduct = (product: Omit<Product, 'id'>) => {
    const newId = Math.max(...products.map((p: Product) => p.id), 0) + 1;
    const newProduct = { ...product, id: newId };
    setProducts([...products, newProduct]);
    return newProduct;
  };

  const deleteProduct = (id: number) => {
    setProducts(products.filter((p: Product) => p.id !== id));
  };

  const searchProducts = (keyword: string) => {
    if (!keyword.trim()) return products;
    return products.filter((p: Product) =>
      p.name.toLowerCase().includes(keyword.toLowerCase())
    );
  };

  return {
    products,
    setProducts,
    addProduct,
    deleteProduct,
    searchProducts,
  };
}
