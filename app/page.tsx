import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ShoppingBag, Shield, Zap, BarChart3 } from "lucide-react";

export default function HomePage() {
  return (
    <div className="flex flex-col min-h-screen">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center gap-2 font-bold text-xl">
            <ShoppingBag className="h-6 w-6" />
            EnterpriseShop
          </Link>
          <nav className="flex items-center gap-4">
            <Link href="/products" className="text-sm font-medium hover:underline">
              Products
            </Link>
            <Link href="/login">
              <Button variant="ghost" size="sm">Sign In</Button>
            </Link>
            <Link href="/register">
              <Button size="sm">Get Started</Button>
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <main className="flex-1">
        <section className="container py-24 md:py-32">
          <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
            <h1 className="text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl">
              Enterprise E-Commerce Platform
            </h1>
            <p className="mt-6 text-lg text-muted-foreground max-w-xl">
              A Shopify-style platform demonstrating secure API infrastructure,
              JWT authentication, server actions, real-time data fetching, and
              enterprise-grade audit logging.
            </p>
            <div className="mt-10 flex gap-4">
              <Link href="/products">
                <Button size="lg">Browse Products</Button>
              </Link>
              <Link href="/dashboard">
                <Button variant="outline" size="lg">Dashboard</Button>
              </Link>
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="container py-16 border-t">
          <div className="grid gap-8 md:grid-cols-3">
            <div className="flex flex-col items-center text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                <Shield className="h-6 w-6 text-primary" />
              </div>
              <h3 className="mt-4 font-semibold">Secure Authentication</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                JWT-based auth with refresh tokens, role-based access control,
                and comprehensive audit trails.
              </p>
            </div>
            <div className="flex flex-col items-center text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                <Zap className="h-6 w-6 text-primary" />
              </div>
              <h3 className="mt-4 font-semibold">Real-Time Data</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                SWR-powered data fetching with caching, revalidation, optimistic
                UI updates, and live inventory tracking.
              </p>
            </div>
            <div className="flex flex-col items-center text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                <BarChart3 className="h-6 w-6 text-primary" />
              </div>
              <h3 className="mt-4 font-semibold">Enterprise Analytics</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Order management, payment processing simulation, inventory
                tracking, and compliance reporting.
              </p>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t py-8">
        <div className="container text-center text-sm text-muted-foreground">
          Enterprise E-Commerce Platform. Built with Next.js, Prisma, and Tailwind CSS.
        </div>
      </footer>
    </div>
  );
}
