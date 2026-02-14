import React, { useEffect, useState } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { productsApi } from '@/db/api';
import type { Product } from '@/types';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useCart } from '@/contexts/CartContext';
import { Skeleton } from '@/components/ui/skeleton';
import { ShoppingCart, Star } from 'lucide-react';

import { formatCurrency } from '@/lib/utils';

const Home: React.FC = () => {
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const category = searchParams.get('category') || 'All';
  const search = searchParams.get('search') || '';
  
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const { addItem } = useCart();

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const data = await productsApi.getAll(category, search);
        setProducts(data);
      } catch (error) {
        console.error('Failed to fetch products:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [category, search]);

  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {[...Array(8)].map((_, i) => (
          <Card key={i} className="overflow-hidden">
            <Skeleton className="h-48 w-full bg-muted" />
            <CardHeader>
              <Skeleton className="h-6 w-3/4 bg-muted" />
              <Skeleton className="h-4 w-full bg-muted" />
            </CardHeader>
            <CardFooter>
              <Skeleton className="h-10 w-full bg-muted" />
            </CardFooter>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">
          {category === 'All' ? 'Latest Products' : category}
          {search && ` - Search results for "${search}"`}
        </h1>
        <p className="text-muted-foreground">{products.length} products found</p>
      </div>

      {products.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="rounded-full bg-muted p-6 mb-4">
            <ShoppingCart className="h-12 w-12 text-muted-foreground" />
          </div>
          <h2 className="text-2xl font-semibold">No products found</h2>
          <p className="text-muted-foreground mt-2">Try adjusting your filters or search query.</p>
          <Button variant="outline" className="mt-6" asChild>
            <Link to="/">View all products</Link>
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {products.map((product) => (
            <Card key={product.id} className="flex flex-col overflow-hidden hover:shadow-lg transition-shadow">
              <Link to={`/product/${product.id}`} className="block">
                <div className="aspect-square relative overflow-hidden bg-muted">
                  <img
                    src={product.image_url || 'https://via.placeholder.com/400?text=No+Image'}
                    alt={product.name}
                    className="object-cover w-full h-full hover:scale-105 transition-transform duration-300"
                  />
                  {product.is_featured && (
                    <div className="absolute top-2 right-2">
                      <div className="bg-primary text-primary-foreground text-[10px] font-bold px-2 py-1 rounded uppercase flex items-center gap-1">
                        <Star className="h-3 w-3 fill-current" />
                        Featured
                      </div>
                    </div>
                  )}
                </div>
              </Link>
              <CardHeader className="p-4 pb-0">
                <div className="text-xs text-muted-foreground mb-1">{product.category}</div>
                <Link to={`/product/${product.id}`} className="hover:text-primary">
                  <CardTitle className="text-lg line-clamp-1">{product.name}</CardTitle>
                </Link>
              </CardHeader>
              <CardContent className="p-4 pt-2 flex-grow">
                <div className="text-2xl font-bold text-primary">
                  {formatCurrency(product.price)}
                </div>
                <p className="text-sm text-muted-foreground line-clamp-2 mt-2">
                  {product.description}
                </p>
              </CardContent>
              <CardFooter className="p-4 pt-0">
                <Button className="w-full gap-2" onClick={() => addItem(product)}>
                  <ShoppingCart className="h-4 w-4" />
                  Add to Cart
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default Home;
