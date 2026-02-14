import React, { useEffect, useState } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import { supabase } from '@/db/supabase';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CheckCircle2, XCircle, Loader2, ArrowRight, ShoppingBag, ShieldCheck } from 'lucide-react';
import { useCart } from '@/contexts/CartContext';
import { formatCurrency } from '@/lib/utils';

const PaymentSuccess: React.FC = () => {
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get('session_id');
  const codOrderId = searchParams.get('order_id');
  const [status, setStatus] = useState<'loading' | 'success' | 'failed'>('loading');
  const [orderData, setOrderData] = useState<any>(null);
  const { clearCart } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    if (status === 'success') {
      toast.success(codOrderId ? 'Order placed!' : 'Payment verified!');
    }
  }, [status, codOrderId]);

  useEffect(() => {
    const verifyPayment = async () => {
      if (codOrderId) {
        try {
          const { data, error } = await supabase.from('orders').select('*').eq('id', codOrderId).single();
          if (!error && data) {
            setOrderData(data);
            setStatus('success');
            clearCart();
          } else {
            setStatus('failed');
          }
        } catch (err) {
          setStatus('failed');
        }
        return;
      }

      if (!sessionId) {
        setStatus('failed');
        return;
      }

      try {
        const { data, error } = await supabase.functions.invoke('verify_stripe_payment', {
          body: { sessionId }
        });

        if (error) {
          const errorMsg = await error?.context?.text();
          throw new Error(errorMsg || error.message);
        }

        if (data.code === 'SUCCESS' && data.data.verified) {
          setOrderData(data.data);
          setStatus('success');
          clearCart();
        } else {
          setStatus('failed');
        }
      } catch (error) {
        console.error('Verification error:', error);
        setStatus('failed');
      }
    };

    verifyPayment();
  }, [sessionId, codOrderId, clearCart]);

  if (status === 'loading') {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Loader2 className="h-12 w-12 text-primary animate-spin mb-4" />
        <h1 className="text-2xl font-bold">Verifying your payment...</h1>
        <p className="text-muted-foreground mt-2">Please do not close this window.</p>
      </div>
    );
  }

  if (status === 'failed') {
    return (
      <div className="max-w-md mx-auto py-20 text-center">
        <XCircle className="h-20 w-20 text-destructive mx-auto mb-6" />
        <h1 className="text-3xl font-bold mb-2">Payment Verification Failed</h1>
        <p className="text-muted-foreground mb-8">
          We couldn't verify your payment. If you believe this is an error, please contact support with your session ID: {sessionId}
        </p>
        <div className="flex flex-col gap-3">
          <Button onClick={() => navigate('/cart')}>Return to Cart</Button>
          <Button variant="outline" asChild>
            <Link to="/">Go to Homepage</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto py-20 text-center">
      <CheckCircle2 className="h-20 w-20 text-green-500 mx-auto mb-6" />
      <h1 className="text-3xl font-bold mb-2">Order Confirmed!</h1>
      <p className="text-muted-foreground mb-6">
        {orderData?.status === 'completed' 
          ? "Thank you! Your order has been placed and verified successfully." 
          : "Your order has been placed and is currently being processed."}
      </p>

      <Card className="mb-6 border-green-200 bg-green-50/50">
        <CardContent className="pt-6">
          <div className="flex flex-col items-center gap-2">
            <Badge className="bg-green-600 hover:bg-green-700 px-4 py-1">
              Verification: SUCCESS
            </Badge>
            <div className="text-sm text-green-700 font-medium">
              Payment Method: {codOrderId && orderData?.payment_method === 'cod' ? 'Cash on Delivery' : 'Online Payment Verified'}
            </div>
            {orderData?.total_amount && (
              <div className="text-lg font-bold text-green-800">
                Amount: {formatCurrency(orderData.total_amount)}
              </div>
            )}
            {orderData?.items?.length > 0 && (
               <div className="text-xs text-green-600 mt-1">
                 Order contains {orderData.items.length} items
               </div>
            )}
          </div>
        </CardContent>
      </Card>

      {orderData?.payment_method === 'upi' && (
        <Card className="mb-6 border-primary/20 bg-primary/5">
          <CardContent className="pt-6 text-center">
            <p className="text-sm text-primary font-bold mb-1">UPI Payment Details</p>
            <p className="text-xs text-muted-foreground mb-2">Paid to ID: 7062227826@jio</p>
            <ShieldCheck className="h-8 w-8 text-primary mx-auto opacity-50" />
          </CardContent>
        </Card>
      )}
      
      <Card className="mb-8 text-left">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground uppercase">Next Steps</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div className="flex items-start gap-2">
            <div className="h-5 w-5 rounded-full bg-green-100 flex items-center justify-center shrink-0">
              <span className="text-[10px] font-bold text-green-700">1</span>
            </div>
            <p>You will receive an order confirmation email shortly.</p>
          </div>
          <div className="flex items-start gap-2">
            <div className="h-5 w-5 rounded-full bg-green-100 flex items-center justify-center shrink-0">
              <span className="text-[10px] font-bold text-green-700">2</span>
            </div>
            <p>Our team will prepare your items for shipping.</p>
          </div>
          <div className="flex items-start gap-2">
            <div className="h-5 w-5 rounded-full bg-green-100 flex items-center justify-center shrink-0">
              <span className="text-[10px] font-bold text-green-700">3</span>
            </div>
            <p>You can track your order status in your profile.</p>
          </div>
        </CardContent>
      </Card>

      <div className="flex flex-col gap-3">
        <Button className="gap-2" asChild>
          <Link to="/orders">
            View Order History
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
        <Button variant="outline" className="gap-2" asChild>
          <Link to="/">
            <ShoppingBag className="h-4 w-4" />
            Continue Shopping
          </Link>
        </Button>
      </div>
    </div>
  );
};

export default PaymentSuccess;
