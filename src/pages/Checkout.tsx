import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useCart } from '@/contexts/CartContext';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Separator } from '@/components/ui/separator';
import { supabase } from '@/db/supabase';
import { toast } from 'sonner';
import { CreditCard, Wallet, MapPin, Truck, ShieldCheck, Tag } from 'lucide-react';

import { formatCurrency } from '@/lib/utils';

const Checkout: React.FC = () => {
  const { items, totalPrice, totalCount, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { discount = 0, couponCode = '' } = location.state || {};
  const [loading, setLoading] = useState(false);

  const [address, setAddress] = useState({
    fullName: '',
    address: '',
    city: '',
    zip: '',
    country: 'India'
  });

  const [paymentMethod, setPaymentMethod] = useState('card');
  const [cardDetails, setCardDetails] = useState({
    number: '',
    expiry: '',
    cvv: ''
  });

  if (items.length === 0) {
    navigate('/cart');
    return null;
  }

  const shippingFee = totalPrice > 10000 ? 0 : 499;
  const total = totalPrice - discount + shippingFee;

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast.error('Please login to checkout');
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('create_stripe_checkout', {
        body: {
          items: items.map(item => ({
            name: item.product.name,
            price: item.product.price,
            quantity: item.quantity,
            image_url: item.product.image_url
          })),
          currency: 'inr',
          payment_method_types: [paymentMethod],
          shipping_address: address,
          discount_amount: discount,
          coupon_code: couponCode
        }
      });

      if (error) {
        const errorMsg = await error?.context?.text();
        throw new Error(errorMsg || error.message);
      }

      if (data.code === 'SUCCESS') {
        if (data.data.isPlaced) {
          toast.success('Order placed successfully!');
          clearCart();
          navigate(`/payment-success?order_id=${data.data.orderId}`);
        } else if (data.data.url) {
          window.open(data.data.url, '_blank');
          toast.success('Redirecting to payment...');
        }
      } else {
        throw new Error(data.message);
      }
    } catch (error: any) {
      console.error('Checkout error:', error);
      toast.error(error.message || 'Failed to initiate checkout');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <h1 className="text-3xl font-bold">Checkout</h1>

      <form onSubmit={handleCheckout} className="grid md:grid-cols-5 gap-8">
        <div className="md:col-span-3 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-5 w-5" />
                Shipping Address
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-2">
                <Label htmlFor="fullName">Full Name</Label>
                <Input
                  id="fullName"
                  required
                  value={address.fullName}
                  onChange={(e) => setAddress({ ...address, fullName: e.target.value })}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="address">Address</Label>
                <Input
                  id="address"
                  required
                  value={address.address}
                  onChange={(e) => setAddress({ ...address, address: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="city">City</Label>
                  <Input
                    id="city"
                    required
                    value={address.city}
                    onChange={(e) => setAddress({ ...address, city: e.target.value })}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="zip">ZIP Code</Label>
                  <Input
                    id="zip"
                    required
                    value={address.zip}
                    onChange={(e) => setAddress({ ...address, zip: e.target.value })}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5" />
                Payment Method
              </CardTitle>
            </CardHeader>
            <CardContent>
              <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod} className="grid gap-4">
                <Label
                  htmlFor="card"
                  className="flex items-center justify-between border p-4 rounded-lg cursor-pointer hover:bg-accent transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <RadioGroupItem value="card" id="card" />
                    <div className="flex items-center gap-2">
                      <CreditCard className="h-4 w-4" />
                      <span>Credit Card</span>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <div className="w-8 h-5 bg-muted rounded"></div>
                    <div className="w-8 h-5 bg-muted rounded"></div>
                  </div>
                </Label>
                <Label
                  htmlFor="online"
                  className="flex items-center justify-between border p-4 rounded-lg cursor-pointer hover:bg-accent transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <RadioGroupItem value="upi" id="online" />
                    <div className="flex items-center gap-2">
                      <Wallet className="h-4 w-4" />
                      <span>Online Payment (UPI)</span>
                    </div>
                  </div>
                </Label>

                {paymentMethod === 'upi' && (
                  <div className="p-4 border rounded-lg bg-primary/5 border-primary/20 space-y-2">
                    <div className="flex items-center gap-2 text-primary font-bold">
                      <ShieldCheck className="h-5 w-5" />
                      <span>UPI ID Verified</span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Pay directly to our UPI ID: <span className="font-mono font-bold text-foreground bg-primary/10 px-2 py-0.5 rounded">7062227826@jio</span>
                    </p>
                    <p className="text-[10px] text-muted-foreground italic">
                      * You will be redirected to complete the payment via secure gateway.
                    </p>
                  </div>
                )}

                <Label
                  htmlFor="cod"
                  className="flex items-center justify-between border p-4 rounded-lg cursor-pointer hover:bg-accent transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <RadioGroupItem value="cod" id="cod" />
                    <div className="flex items-center gap-2">
                      <Truck className="h-4 w-4" />
                      <span>Cash on Delivery</span>
                    </div>
                  </div>
                </Label>

                {paymentMethod === 'card' && (
                  <div className="grid gap-4 p-4 border rounded-lg bg-muted/30">
                    <div className="grid gap-2">
                      <Label htmlFor="cardNumber">Card Number</Label>
                      <Input 
                        id="cardNumber" 
                        placeholder="0000 0000 0000 0000" 
                        value={cardDetails.number}
                        onChange={(e) => setCardDetails({...cardDetails, number: e.target.value})}
                        required={paymentMethod === 'card'}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="grid gap-2">
                        <Label htmlFor="expiry">Expiry Date</Label>
                        <Input 
                          id="expiry" 
                          placeholder="MM/YY" 
                          value={cardDetails.expiry}
                          onChange={(e) => setCardDetails({...cardDetails, expiry: e.target.value})}
                          required={paymentMethod === 'card'}
                        />
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="cvv">CVV</Label>
                        <Input 
                          id="cvv" 
                          placeholder="123" 
                          value={cardDetails.cvv}
                          onChange={(e) => setCardDetails({...cardDetails, cvv: e.target.value})}
                          required={paymentMethod === 'card'}
                        />
                      </div>
                    </div>
                    <p className="text-[10px] text-muted-foreground">
                      * For Credit Card, you will be redirected to Stripe for secure processing after filling these details.
                    </p>
                  </div>
                )}
              </RadioGroup>
            </CardContent>
          </Card>
        </div>

        <div className="md:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="max-h-[300px] overflow-auto space-y-3">
                  {items.map((item) => (
                    <div key={item.id} className="flex justify-between text-sm">
                      <span className="text-muted-foreground line-clamp-1 flex-1 mr-4">
                        {item.quantity}x {item.product.name}
                      </span>
                      <span className="font-medium">{formatCurrency(item.product.price * item.quantity)}</span>
                    </div>
                  ))}
                </div>
                <Separator />
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal</span>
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
                <div className="flex justify-between text-xl font-bold">
                  <span>Total</span>
                  <span>{formatCurrency(total)}</span>
                </div>
              </CardContent>
              <CardFooter>
                <Button className="w-full h-12" type="submit" disabled={loading}>
                  {loading ? 'Processing...' : `Pay ${formatCurrency(total)}`}
                </Button>
              </CardFooter>
          </Card>
          
          <div className="flex items-center gap-2 text-xs text-muted-foreground justify-center">
            <Truck className="h-3 w-3" />
            <span>Secure SSL encrypted checkout</span>
          </div>
        </div>
      </form>
    </div>
  );
};

export default Checkout;
