import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, Laptop, Smartphone, Headphones, Watch, Tv, Package, Tablet, Camera, Cpu, Gamepad2, MousePointer2, Shield } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/contexts/AuthContext';

const categories = [
  { name: 'All', icon: Home, path: '/' },
  { name: 'Laptops', icon: Laptop, path: '/?category=Laptops' },
  { name: 'Smartphones', icon: Smartphone, path: '/?category=Smartphones' },
  { name: 'Audio', icon: Headphones, path: '/?category=Audio' },
  { name: 'Wearables', icon: Watch, path: '/?category=Wearables' },
  { name: 'TV & Home', icon: Tv, path: '/?category=TV%20%26%20Home' },
  { name: 'Tablets', icon: Tablet, path: '/?category=Tablets' },
  { name: 'Photography', icon: Camera, path: '/?category=Photography' },
  { name: 'Components', icon: Cpu, path: '/?category=Components' },
  { name: 'Gaming', icon: Gamepad2, path: '/?category=Gaming' },
  { name: 'Accessories', icon: MousePointer2, path: '/?category=Accessories' },
];

const Sidebar: React.FC = () => {
  const location = useLocation();
  const { profile } = useAuth();
  const searchParams = new URLSearchParams(location.search);
  const currentCategory = searchParams.get('category') || 'All';

  return (
    <aside className="hidden border-r bg-muted/40 md:block md:w-[240px] lg:w-[280px]">
      <div className="flex h-full max-h-screen flex-col gap-2">
        <div className="flex h-16 items-center border-b px-6">
          <Link to="/" className="flex items-center gap-2 font-bold text-xl text-primary">
            <Package className="h-6 w-6" />
            <span>TechStore</span>
          </Link>
        </div>
        <div className="flex-1 overflow-auto py-2">
          <nav className="grid items-start px-4 text-sm font-medium">
            <div className="mb-4 px-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Categories
            </div>
            {categories.map((category) => (
              <Link
                key={category.name}
                to={category.path}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 transition-all hover:text-primary",
                  currentCategory === category.name ? "bg-accent text-accent-foreground" : "text-muted-foreground"
                )}
              >
                <category.icon className="h-4 w-4" />
                {category.name}
              </Link>
            ))}
          </nav>
        </div>
        {profile?.role === 'admin' && (
          <div className="mt-auto p-4 border-t">
            <Link
              to="/admin"
              className="flex items-center gap-3 rounded-lg px-3 py-2 text-primary font-bold transition-all hover:bg-accent"
            >
              <Shield className="h-4 w-4" />
              Admin Panel
            </Link>
          </div>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;
