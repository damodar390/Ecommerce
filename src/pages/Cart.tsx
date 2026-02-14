import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '@/contexts/CartContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { ShoppingCart, Trash2, ArrowRight, Minus, Plus, Tag } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';

import { formatCurrency } from '@/lib/utils';

const Cart: React.FC = () => {
  const { items, updateQuantity, removeItem, totalPrice, totalCount } = useCart();
  const navigate = useNavigate();
  const [coupon, setCoupon] = React.useState('');
  const [discount, setDiscount] = React.useState(0);
  const [appliedCoupon, setAppliedCoupon] = React.useState('');

  const handleApplyCoupon = () => {
    const code = coupon.toUpperCase();
    if (code === 'TECH10') {
      setDiscount(totalPrice * 0.1);
      setAppliedCoupon('TECH10');
      toast.success('Coupon applied! 10% discount added.');
    } else if (code === 'FIRST500') {
      setDiscount(500);
      setAppliedCoupon('FIRST500');
      toast.success('Coupon applied! ₹500 discount added.');
    } else if (code === 'SAVE125K') {
      setDiscount(124998);
      setAppliedCoupon('SAVE125K');
      toast.success('Coupon applied! ₹1,24,998 discount added.');
    } else {
      toast.error('Invalid coupon code.');
    }
  };

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="rounded-full bg-muted p-6 mb-4">
          <ShoppingCart className="h-12 w-12 text-muted-foreground" />
        </div>
        <h2 className="text-2xl font-semibold">Your cart is empty</h2>
        <p className="text-muted-foreground mt-2">Looks like you haven't added anything to your cart yet.</p>
        <Button className="mt-6" asChild>
          <Link to="/">Start Shopping</Link>
        </Button>
      </div>
    );
  }

  const shippingFee = totalPrice > 10000 ? 0 : 499;

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold">Shopping Cart</h1>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          {items.map((item) => (
            <Card key={item.id} className="overflow-hidden">
              <div className="flex flex-col sm:flex-row p-4 gap-4">
                <div className="w-full sm:w-32 h-32 bg-muted rounded-md overflow-hidden shrink-0">
                  <img
                    src={item.product.image_url || 'https://via.placeholder.com/150'}
                    alt={item.product.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-grow flex flex-col justify-between">
                  <div className="flex justify-between items-start">
                    <div>
                      <Link to={`/product/${item.product_id}`} className="font-semibold text-lg hover:text-primary">
                        {item.product.name}
                      </Link>
                      <p className="text-sm text-muted-foreground">{item.product.category}</p>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-destructive hover:bg-destructive/10"
                      onClick={() => removeItem(item.id)}
                    >
                      <Trash2 className="h-5 w-5" />
                    </Button>
                  </div>
                  <div className="flex justify-between items-end mt-4">
                    <div className="flex items-center border rounded-md h-9">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      >
                        <Minus className="h-3 w-3" />
                      </Button>
                      <span className="w-10 text-center text-sm font-medium">{item.quantity}</span>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      >
                        <Plus className="h-3 w-3" />
                      </Button>
                    </div>
                    <div className="text-xl font-bold">
                      {formatCurrency(item.product.price * item.quantity)}
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Discount Code</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex gap-2">
                <Input
                  placeholder="Enter code (e.g. SAVE125K)"
                  value={coupon}
                  onChange={(e) => setCoupon(e.target.value)}
                  disabled={!!appliedCoupon}
                />
                <Button variant="outline" onClick={handleApplyCoupon} disabled={!!appliedCoupon || !coupon}>
                  Apply
                </Button>
              </div>
              {appliedCoupon && (
                <p className="text-xs text-green-600 mt-2 flex items-center gap-1">
                  <Tag className="h-3 w-3" />
                  Code {appliedCoupon} applied!
                  <button className="underline ml-2" onClick={() => { setAppliedCoupon(''); setDiscount(0); setCoupon(''); }}>Remove</button>
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal ({totalCount} items)</span>
                <span>{formatCurrency(totalPrice)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-green-600">
                  <span className="flex items-center gap-1"><Tag className="h-3 w-3" /> Discount</span>
                  <span>-{formatCurrency(discount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-muted-foreground">Shipping</span>
                <span>{shippingFee === 0 ? 'Free' : formatCurrency(shippingFee)}</span>
              </div>
              <Separator />
              <div className="flex justify-between text-lg font-bold">
                <span>Total</span>
                <span>{formatCurrency(totalPrice - discount + shippingFee)}</span>
              </div>
            </CardContent>
            <CardFooter>
              <Button 
                className="w-full h-12 gap-2" 
                size="lg" 
                onClick={() => navigate('/checkout', { state: { discount, couponCode: appliedCoupon } })}
              >
                Proceed to Checkout
                <ArrowRight className="h-4 w-4" />
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Cart;
