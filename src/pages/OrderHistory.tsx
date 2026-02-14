import React, { useEffect, useState } from 'react';
import { ordersApi } from '@/db/api';
import { useAuth } from '@/contexts/AuthContext';
import { useCart } from '@/contexts/CartContext';
import { supabase } from '@/db/supabase';
import { toast } from 'sonner';
import type { Order, Product } from '@/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Loader2, Package, Calendar, CreditCard, ChevronRight, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';

import { formatCurrency } from '@/lib/utils';

const OrderHistory: React.FC = () => {
  const { user } = useAuth();
  const { addItem } = useCart();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      if (!user) return;
      setLoading(true);
      try {
        const data = await ordersApi.getByUserId(user.id);
        setOrders(data);
      } catch (error) {
        console.error('Failed to fetch orders:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, [user]);

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="text-center py-20">
        <Package className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
        <h2 className="text-2xl font-bold">No orders yet</h2>
        <p className="text-muted-foreground mt-2">Start shopping to see your order history here!</p>
        <Button className="mt-6" asChild>
          <Link to="/">Browse Products</Link>
        </Button>
      </div>
    );
  }

  const handleReorder = async (order: Order) => {
    toast.loading('Adding items to cart...');
    try {
      // For reorder, we try to fetch current product data to ensure availability
      const { data: allProducts } = await supabase.from('products').select('*');
      if (!allProducts) throw new Error('Could not fetch products');

      let addedCount = 0;
      for (const item of order.items) {
        const product = (allProducts as Product[]).find(p => p.name === item.name);
        if (product) {
          // Add to cart with stored quantity
          for (let i = 0; i < item.quantity; i++) {
            addItem(product);
          }
          addedCount++;
        }
      }

      toast.dismiss();
      if (addedCount > 0) {
        toast.success(`Added ${addedCount} items back to your cart!`);
      } else {
        toast.error('Some items may no longer be available.');
      }
    } catch (err) {
      toast.dismiss();
      toast.error('Failed to reorder items.');
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return <Badge className="bg-green-500">Completed</Badge>;
      case 'pending':
        return <Badge variant="outline" className="text-orange-500 border-orange-500">Pending</Badge>;
      case 'cancelled':
        return <Badge variant="destructive">Cancelled</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-bold">Order History</h1>
        <p className="text-muted-foreground">Manage and track your past orders.</p>
      </div>

      <div className="grid gap-6">
        {orders.map((order) => (
          <Card key={order.id} className="overflow-hidden">
            <CardHeader className="bg-muted/50 p-4 sm:p-6">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="grid gap-1">
                  <div className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Order ID</div>
                  <div className="font-mono text-sm">{order.id}</div>
                </div>
                <div className="flex gap-4 sm:gap-8">
                  <div className="grid gap-1">
                    <div className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Date</div>
                    <div className="flex items-center gap-1 text-sm">
                      <Calendar className="h-3 w-3" />
                      {new Date(order.created_at).toLocaleDateString()}
                    </div>
                  </div>
                  <div className="grid gap-1">
                    <div className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Total</div>
                    <div className="font-bold text-sm">{formatCurrency(order.total_amount)}</div>
                  </div>
                </div>
                <div className="self-end sm:self-center">
                  {getStatusBadge(order.status)}
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-4 sm:p-6">
              <div className="space-y-4">
                {order.items.map((item: any, idx: number) => (
                  <div key={idx} className="flex items-center gap-4">
                    <div className="h-16 w-16 rounded bg-muted overflow-hidden shrink-0 border">
                      <img
                        src={item.image_url || 'https://via.placeholder.com/64'}
                        alt={item.name}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="flex-grow">
                      <div className="font-medium text-sm sm:text-base">{item.name}</div>
                      <div className="text-xs text-muted-foreground">Qty: {item.quantity} × {formatCurrency(item.price/100)}</div>
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="mt-6 pt-6 border-t flex justify-between items-center">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <CreditCard className="h-4 w-4" />
                  <span>Paid with Stripe</span>
                </div>
                <Button variant="ghost" size="sm" className="gap-1" onClick={() => handleReorder(order)}>
                  <RefreshCw className="h-4 w-4" />
                  Reorder
                </Button>
                <Button variant="ghost" size="sm" className="gap-1" asChild>
                  <Link to={`/product/${order.id}`}>
                    Details
                    <ChevronRight className="h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default OrderHistory;
