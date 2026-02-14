import { supabase } from './supabase';
import type { Product, CartItem, Order, Profile } from '@/types';

export const productsApi = {
  async getAll(category?: string, search?: string) {
    let query = supabase.from('products').select('*');
    if (category && category !== 'All') {
      query = query.eq('category', category);
    }
    if (search) {
      query = query.ilike('name', `%${search}%`);
    }
    const { data, error } = await query.order('created_at', { ascending: false });
    if (error) throw error;
    return data as Product[];
  },

  async getById(id: string) {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('id', id)
      .maybeSingle();
    if (error) throw error;
    return data as Product | null;
  }
};

export const cartApi = {
  async getItems(userId: string) {
    const { data, error } = await supabase
      .from('cart_items')
      .select('*, product:products(*)')
      .eq('user_id', userId);
    if (error) throw error;
    return data as (CartItem & { product: Product })[];
  },

  async addToCart(userId: string, productId: string, quantity: number = 1) {
    const { data: existing } = await supabase
      .from('cart_items')
      .select('*')
      .eq('user_id', userId)
      .eq('product_id', productId)
      .maybeSingle();

    if (existing) {
      const { error } = await supabase
        .from('cart_items')
        .update({ quantity: existing.quantity + quantity })
        .eq('id', existing.id);
      if (error) throw error;
    } else {
      const { error } = await supabase
        .from('cart_items')
        .insert({ user_id: userId, product_id: productId, quantity });
      if (error) throw error;
    }
  },

  async updateQuantity(id: string, quantity: number) {
    if (quantity <= 0) {
      return this.removeFromCart(id);
    }
    const { error } = await supabase
      .from('cart_items')
      .update({ quantity })
      .eq('id', id);
    if (error) throw error;
  },

  async removeFromCart(id: string) {
    const { error } = await supabase
      .from('cart_items')
      .delete()
      .eq('id', id);
    if (error) throw error;
  },

  async clearCart(userId: string) {
    const { error } = await supabase
      .from('cart_items')
      .delete()
      .eq('user_id', userId);
    if (error) throw error;
  }
};

export const ordersApi = {
  async getByUserId(userId: string) {
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data as Order[];
  },

  async getById(id: string) {
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .eq('id', id)
      .maybeSingle();
    if (error) throw error;
    return data as Order | null;
  },
  async getAll() {
    const { data, error } = await supabase
      .from('orders')
      .select('*, profile:profiles(full_name, email)')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data as (Order & { profile: { full_name: string | null; email: string } })[];
  },

  async updateStatus(id: string, status: string) {
    const { error } = await supabase
      .from('orders')
      .update({ status })
      .eq('id', id);
    if (error) throw error;
  }
};

export const adminApi = {
  async getStats() {
    const { data: orders } = await supabase.from('orders').select('total_amount, status');
    const { count: productsCount } = await supabase.from('products').select('*', { count: 'exact', head: true });
    const { count: usersCount } = await supabase.from('profiles').select('*', { count: 'exact', head: true });

    const totalSales = orders?.reduce((sum, order) => sum + (order.status === 'completed' ? Number(order.total_amount) : 0), 0) || 0;
    const totalOrders = orders?.length || 0;

    return {
      totalSales,
      totalOrders,
      productsCount: productsCount || 0,
      usersCount: usersCount || 0
    };
  },

  async getAllUsers() {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data as Profile[];
  },

  async updateUserRole(userId: string, role: string) {
    const { error } = await supabase
      .from('profiles')
      .update({ role })
      .eq('id', userId);
    if (error) throw error;
  },

  async createProduct(product: Omit<Product, 'id' | 'created_at' | 'updated_at'>) {
    const { error } = await supabase
      .from('products')
      .insert(product);
    if (error) throw error;
  },

  async updateProduct(id: string, product: Partial<Product>) {
    const { error } = await supabase
      .from('products')
      .update(product)
      .eq('id', id);
    if (error) throw error;
  },

  async deleteProduct(id: string) {
    const { error } = await supabase
      .from('products')
      .delete()
      .eq('id', id);
    if (error) throw error;
  }
};
