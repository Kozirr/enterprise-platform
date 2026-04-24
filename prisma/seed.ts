import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  // Clear existing data
  await prisma.auditLog.deleteMany();
  await prisma.inventoryLog.deleteMany();
  await prisma.paymentTransaction.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.cartItem.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
  await prisma.refreshToken.deleteMany();
  await prisma.user.deleteMany();

  // Create admin user
  const adminPassword = await bcrypt.hash("admin123", 10);
  const admin = await prisma.user.create({
    data: {
      email: "admin@enterprise.com",
      password: adminPassword,
      name: "System Administrator",
      role: "ADMIN",
    },
  });

  // Create customer user
  const customerPassword = await bcrypt.hash("customer123", 10);
  const customer = await prisma.user.create({
    data: {
      email: "customer@example.com",
      password: customerPassword,
      name: "John Doe",
      role: "CUSTOMER",
    },
  });

  // Create seller user
  const sellerPassword = await bcrypt.hash("seller123", 10);
  const seller = await prisma.user.create({
    data: {
      email: "seller@enterprise.com",
      password: sellerPassword,
      name: "Jane Smith",
      role: "SELLER",
    },
  });

  // Create categories
  const electronics = await prisma.category.create({
    data: { name: "Electronics", slug: "electronics", description: " gadgets and devices" },
  });
  const clothing = await prisma.category.create({
    data: { name: "Clothing", slug: "clothing", description: "Apparel and accessories" },
  });
  const home = await prisma.category.create({
    data: { name: "Home & Living", slug: "home-living", description: "Home decor and furniture" },
  });
  const books = await prisma.category.create({
    data: { name: "Books", slug: "books", description: "Physical and digital books" },
  });

  // Create products
  const products = await prisma.product.createMany({
    data: [
      {
        name: "Wireless Bluetooth Headphones",
        slug: "wireless-bluetooth-headphones",
        description: "Premium noise-cancelling over-ear headphones with 30-hour battery life.",
        price: 149.99,
        stock: 45,
        imageUrl: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&auto=format&fit=crop",
        categoryId: electronics.id,
      },
      {
        name: "Smart Fitness Watch",
        slug: "smart-fitness-watch",
        description: "Track your workouts, heart rate, and sleep with this advanced fitness tracker.",
        price: 199.99,
        stock: 30,
        imageUrl: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&auto=format&fit=crop",
        categoryId: electronics.id,
      },
      {
        name: "Organic Cotton T-Shirt",
        slug: "organic-cotton-t-shirt",
        description: "Comfortable, sustainable, and stylish everyday wear.",
        price: 29.99,
        stock: 120,
        imageUrl: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500&auto=format&fit=crop",
        categoryId: clothing.id,
      },
      {
        name: "Denim Jacket",
        slug: "denim-jacket",
        description: "Classic blue denim jacket with modern fit and durable construction.",
        price: 89.99,
        stock: 25,
        imageUrl: "https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=500&auto=format&fit=crop",
        categoryId: clothing.id,
      },
      {
        name: "Ceramic Coffee Mug Set",
        slug: "ceramic-coffee-mug-set",
        description: "Set of 4 handcrafted ceramic mugs, microwave and dishwasher safe.",
        price: 34.99,
        stock: 60,
        imageUrl: "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=500&auto=format&fit=crop",
        categoryId: home.id,
      },
      {
        name: "Scented Candle Collection",
        slug: "scented-candle-collection",
        description: "Set of 3 luxury soy candles with calming essential oil blends.",
        price: 44.99,
        stock: 40,
        imageUrl: "https://images.unsplash.com/photo-1602826511473-1f782602961f?w=500&auto=format&fit=crop",
        categoryId: home.id,
      },
      {
        name: "The Art of Programming",
        slug: "the-art-of-programming",
        description: "Comprehensive guide to software engineering best practices.",
        price: 54.99,
        stock: 15,
        imageUrl: "https://images.unsplash.com/photo-1532012197267-da84d127e765?w=500&auto=format&fit=crop",
        categoryId: books.id,
      },
      {
        name: "Design Patterns Explained",
        slug: "design-patterns-explained",
        description: "Learn the fundamental patterns shaping modern software architecture.",
        price: 42.99,
        stock: 22,
        imageUrl: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=500&auto=format&fit=crop",
        categoryId: books.id,
      },
      {
        name: "Portable Mechanical Keyboard",
        slug: "portable-mechanical-keyboard",
        description: "Compact 60% mechanical keyboard with hot-swappable switches.",
        price: 119.99,
        stock: 18,
        imageUrl: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=500&auto=format&fit=crop",
        categoryId: electronics.id,
      },
      {
        name: "Ultra HD Webcam",
        slug: "ultra-hd-webcam",
        description: "4K webcam with auto-focus and noise-reduction microphone.",
        price: 79.99,
        stock: 35,
        imageUrl: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=500&auto=format&fit=crop",
        categoryId: electronics.id,
      },
    ],
  });

  // Create sample orders for customer
  const productList = await prisma.product.findMany();

  const order1 = await prisma.order.create({
    data: {
      userId: customer.id,
      status: "DELIVERED",
      totalAmount: 179.98,
      shippingAddress: "123 Main St, New York, NY 10001",
      orderItems: {
        create: [
          { productId: productList[0].id, quantity: 1, price: 149.99 },
          { productId: productList[2].id, quantity: 1, price: 29.99 },
        ],
      },
      paymentTransaction: {
        create: {
          amount: 179.98,
          status: "SUCCEEDED",
          processedAt: new Date(),
        },
      },
    },
  });

  await prisma.order.create({
    data: {
      userId: customer.id,
      status: "PROCESSING",
      totalAmount: 89.99,
      shippingAddress: "123 Main St, New York, NY 10001",
      orderItems: {
        create: [
          { productId: productList[3].id, quantity: 1, price: 89.99 },
        ],
      },
      paymentTransaction: {
        create: {
          amount: 89.99,
          status: "PROCESSING",
        },
      },
    },
  });

  // Add inventory logs
  for (const product of productList) {
    await prisma.inventoryLog.create({
      data: {
        productId: product.id,
        change: product.stock,
        reason: "Initial stock",
      },
    });
  }

  // Add audit logs
  await prisma.auditLog.create({
    data: {
      userId: admin.id,
      action: "SEED",
      entity: "DATABASE",
      details: "Database seeded with initial data",
    },
  });

  console.log("Seed completed successfully!");
  console.log(`Admin: admin@enterprise.com / admin123`);
  console.log(`Customer: customer@example.com / customer123`);
  console.log(`Seller: seller@enterprise.com / seller123`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
