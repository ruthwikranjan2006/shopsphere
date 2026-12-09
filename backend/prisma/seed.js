import crypto from 'node:crypto';
import bcrypt from 'bcrypt';
import { PrismaClient } from '@prisma/client';
import dotenv from 'dotenv';

dotenv.config();

const prisma = new PrismaClient();
const BCRYPT_ROUNDS = 12;

async function main() {
  console.log('Seeding ShopSphere database...');

  // 1. Secure Administrator Provisioning (credentials never hardcoded in source control)
  const adminEmail = (process.env.SEED_ADMIN_EMAIL || 'admin@shopsphere.local').toLowerCase();
  const adminName = process.env.SEED_ADMIN_NAME || 'ShopSphere Admin';
  const existingAdmin = await prisma.user.findUnique({ where: { email: adminEmail } });

  let adminUser = existingAdmin;
  if (!existingAdmin) {
    const providedPassword = process.env.SEED_ADMIN_PASSWORD;
    const rawPassword = providedPassword || crypto.randomBytes(16).toString('base64url');
    const passwordHash = await bcrypt.hash(rawPassword, BCRYPT_ROUNDS);

    adminUser = await prisma.user.create({
      data: {
        name: adminName,
        email: adminEmail,
        passwordHash,
        role: 'ADMIN',
        accountStatus: 'ACTIVE',
      },
    });

    if (providedPassword) {
      console.log(`Provisioned admin user (${adminEmail}) using SEED_ADMIN_PASSWORD from environment.`);
    } else {
      console.log(`Provisioned admin user (${adminEmail}) with generated password: ${rawPassword}`);
      console.log('Store this password securely or set SEED_ADMIN_PASSWORD in backend/.env.');
    }
  } else {
    console.log(`Admin user (${adminEmail}) already exists; skipping creation.`);
  }

  // 2. Sample Development Customers
  const customerPass = process.env.SEED_CUSTOMER_PASSWORD || 'ShopSphereDev!2026';
  const customerHash = await bcrypt.hash(customerPass, BCRYPT_ROUNDS);

  const customerAarav = await prisma.user.upsert({
    where: { email: 'aarav.mehta@example.com' },
    update: { name: 'Aarav Mehta' },
    create: {
      name: 'Aarav Mehta',
      email: 'aarav.mehta@example.com',
      passwordHash: customerHash,
      role: 'CUSTOMER',
      accountStatus: 'ACTIVE',
    },
  });

  const customerElena = await prisma.user.upsert({
    where: { email: 'elena.r@example.com' },
    update: { name: 'Elena Rostova' },
    create: {
      name: 'Elena Rostova',
      email: 'elena.r@example.com',
      passwordHash: customerHash,
      role: 'CUSTOMER',
      accountStatus: 'ACTIVE',
    },
  });

  // 3. Addresses
  const existingAddresses = await prisma.address.count({ where: { userId: customerAarav.id } });
  if (existingAddresses === 0) {
    await prisma.address.createMany({
      data: [
        {
          userId: customerAarav.id,
          fullName: 'Aarav Mehta',
          phone: '+1 (415) 555-0148',
          addressLine: '412 Mission Street, Apt 6B',
          city: 'San Francisco',
          state: 'CA',
          postalCode: '94105',
          country: 'United States',
          addressType: 'HOME',
          isDefault: true,
        },
        {
          userId: customerAarav.id,
          fullName: 'Aarav Mehta',
          phone: '+1 (415) 555-0190',
          addressLine: '550 Howard Street, Suite 400',
          city: 'San Francisco',
          state: 'CA',
          postalCode: '94105',
          country: 'United States',
          addressType: 'WORK',
          isDefault: false,
        },
      ],
    });
  }

  // 4. Categories
  const categoryDefinitions = [
    {
      name: 'Home & Objects',
      slug: 'home-objects',
      description: 'Architectural ceramics, lighting, and tactile table objects.',
    },
    {
      name: 'Audio & Desk',
      slug: 'audio-desk',
      description: 'Precision acoustics and minimal workspace hardware.',
    },
    {
      name: 'Apparel',
      slug: 'apparel',
      description: 'Tailored outerwear and breathable natural textiles.',
    },
    {
      name: 'Carry & Leather',
      slug: 'carry-leather',
      description: 'Structured bags and everyday leather essentials.',
    },
  ];

  const categoryMap = {};
  for (const cat of categoryDefinitions) {
    const saved = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name, description: cat.description },
      create: cat,
    });
    categoryMap[cat.slug] = saved;
  }

  // 5. Products, Images, and Initial Inventory Movements
  const productDefinitions = [
    {
      sku: 'SS-HOM-001',
      name: 'Stoneware Architectural Vessel',
      categorySlug: 'home-objects',
      price: '128.00',
      discountPrice: '98.00',
      stockQuantity: 18,
      status: 'PUBLISHED',
      isFeatured: true,
      description: 'Wheel-thrown matte stoneware vessel finished in raw mineral glaze for quiet architectural presence.',
      images: [
        { imageUrl: '/images/products/ceramic-vessel.svg', displayOrder: 0, altText: 'Stoneware Architectural Vessel front view' },
        { imageUrl: '/images/products/espresso-carafe.svg', displayOrder: 1, altText: 'Stoneware Architectural Vessel tabletop pairing' },
      ],
    },
    {
      sku: 'SS-AUD-014',
      name: 'Reference Studio Headphones',
      categorySlug: 'audio-desk',
      price: '340.00',
      discountPrice: null,
      stockQuantity: 12,
      status: 'PUBLISHED',
      isFeatured: true,
      description: 'Closed-back acoustic headphones machined from anodized aluminum with memory-foam ear cushions.',
      images: [
        { imageUrl: '/images/products/studio-headphones.svg', displayOrder: 0, altText: 'Reference Studio Headphones' },
      ],
    },
    {
      sku: 'SS-HOM-009',
      name: 'Monolith Matte Desk Lamp',
      categorySlug: 'home-objects',
      price: '215.00',
      discountPrice: '185.00',
      stockQuantity: 6,
      status: 'PUBLISHED',
      isFeatured: true,
      description: 'Precision-weighted steel task lamp with warm 2700K glare-free diffuser and stepless dimmer.',
      images: [
        { imageUrl: '/images/products/desk-lamp.svg', displayOrder: 0, altText: 'Monolith Matte Desk Lamp' },
      ],
    },
    {
      sku: 'SS-CAR-004',
      name: 'Structured Bridle Tote',
      categorySlug: 'carry-leather',
      price: '290.00',
      discountPrice: null,
      stockQuantity: 9,
      status: 'PUBLISHED',
      isFeatured: true,
      description: 'Full-grain vegetable-tanned leather carryall sized for a 16-inch laptop and daily documents.',
      images: [
        { imageUrl: '/images/products/leather-tote.svg', displayOrder: 0, altText: 'Structured Bridle Tote' },
      ],
    },
    {
      sku: 'SS-APP-021',
      name: 'Double-Faced Wool Overcoat',
      categorySlug: 'apparel',
      price: '460.00',
      discountPrice: '390.00',
      stockQuantity: 4,
      status: 'PUBLISHED',
      isFeatured: false,
      description: 'Unlined tailored overcoat cut from Italian virgin wool with clean concealed placket.',
      images: [
        { imageUrl: '/images/products/wool-overcoat.svg', displayOrder: 0, altText: 'Double-Faced Wool Overcoat' },
      ],
    },
    {
      sku: 'SS-HOM-017',
      name: 'Pour-Over Espresso Carafe',
      categorySlug: 'home-objects',
      price: '84.00',
      discountPrice: null,
      stockQuantity: 27,
      status: 'PUBLISHED',
      isFeatured: false,
      description: 'Double-walled ceramic carafe engineered for thermal stability and clean pour geometry.',
      images: [
        { imageUrl: '/images/products/espresso-carafe.svg', displayOrder: 0, altText: 'Pour-Over Espresso Carafe' },
      ],
    },
    {
      sku: 'SS-AUD-028',
      name: 'Tactile Aluminum Keyboard',
      categorySlug: 'audio-desk',
      price: '245.00',
      discountPrice: null,
      stockQuantity: 0,
      status: 'PUBLISHED',
      isFeatured: false,
      description: 'Compact 75% CNC aluminum mechanical keyboard with hot-swappable linear switches.',
      images: [
        { imageUrl: '/images/products/mechanical-keyboard.svg', displayOrder: 0, altText: 'Tactile Aluminum Keyboard' },
      ],
    },
    {
      sku: 'SS-APP-033',
      name: 'Heavyweight Linen Overshirt',
      categorySlug: 'apparel',
      price: '155.00',
      discountPrice: '129.00',
      stockQuantity: 14,
      status: 'PUBLISHED',
      isFeatured: false,
      description: 'Relaxed-fit Belgian linen overshirt garment-washed for structure and breathable drape.',
      images: [
        { imageUrl: '/images/products/linen-overshirt.svg', displayOrder: 0, altText: 'Heavyweight Linen Overshirt' },
      ],
    },
  ];

  const productMap = {};
  for (const prod of productDefinitions) {
    const existing = await prisma.product.findUnique({ where: { sku: prod.sku } });
    if (!existing) {
      const created = await prisma.product.create({
        data: {
          sku: prod.sku,
          name: prod.name,
          description: prod.description,
          price: prod.price,
          discountPrice: prod.discountPrice,
          categoryId: categoryMap[prod.categorySlug].id,
          stockQuantity: prod.stockQuantity,
          status: prod.status,
          isFeatured: prod.isFeatured,
          images: { create: prod.images },
          inventoryMovements: {
            create: {
              movementType: 'INITIAL',
              quantityChange: prod.stockQuantity,
              previousQuantity: 0,
              newQuantity: prod.stockQuantity,
              reason: 'Initial catalog seed',
            },
          },
        },
      });
      productMap[prod.sku] = created;
    } else {
      productMap[prod.sku] = existing;
    }
  }

  // 6. Coupons
  const coupons = [
    {
      code: 'WINTER15',
      discountType: 'PERCENTAGE',
      discountValue: '15.00',
      minOrderValue: '150.00',
      startDate: new Date('2026-11-01T00:00:00Z'),
      expiryDate: new Date('2027-03-31T23:59:59Z'),
      usageLimit: 500,
      usedCount: 0,
      isActive: true,
    },
    {
      code: 'WELCOME20',
      discountType: 'FIXED',
      discountValue: '20.00',
      minOrderValue: '100.00',
      startDate: new Date('2026-11-01T00:00:00Z'),
      expiryDate: new Date('2027-06-30T23:59:59Z'),
      usageLimit: 1000,
      usedCount: 0,
      isActive: true,
    },
  ];

  for (const c of coupons) {
    await prisma.coupon.upsert({
      where: { code: c.code },
      update: { isActive: c.isActive },
      create: c,
    });
  }

  // 7. Cart & Wishlist for Aarav
  const cart = await prisma.cart.upsert({
    where: { userId: customerAarav.id },
    update: {},
    create: { userId: customerAarav.id },
  });
  await prisma.cartItem.upsert({
    where: {
      cartId_productId: {
        cartId: cart.id,
        productId: productMap['SS-HOM-001'].id,
      },
    },
    update: {},
    create: {
      cartId: cart.id,
      productId: productMap['SS-HOM-001'].id,
      quantity: 1,
    },
  });

  const wishlist = await prisma.wishlist.upsert({
    where: { userId: customerAarav.id },
    update: {},
    create: { userId: customerAarav.id },
  });
  await prisma.wishlistItem.upsert({
    where: {
      wishlistId_productId: {
        wishlistId: wishlist.id,
        productId: productMap['SS-AUD-014'].id,
      },
    },
    update: {},
    create: {
      wishlistId: wishlist.id,
      productId: productMap['SS-AUD-014'].id,
    },
  });

  // 8. Sample Order + OrderItem + Payment
  const sampleOrderNumber = 'SS-2026-1001';
  const existingOrder = await prisma.order.findUnique({ where: { orderNumber: sampleOrderNumber } });
  if (!existingOrder) {
    const headphones = productMap['SS-AUD-014'];
    await prisma.order.create({
      data: {
        userId: customerElena.id,
        orderNumber: sampleOrderNumber,
        shippingFullName: 'Elena Rostova',
        shippingPhone: '+1 (212) 555-0192',
        shippingAddressLine: '88 Mercer Street, Floor 3',
        shippingCity: 'New York',
        shippingState: 'NY',
        shippingPostalCode: '10012',
        shippingCountry: 'United States',
        shippingAddressType: 'WORK',
        subtotal: '340.00',
        discount: '0.00',
        shippingCost: '0.00',
        total: '340.00',
        orderStatus: 'DELIVERED',
        paymentStatus: 'PAID',
        items: {
          create: [
            {
              productId: headphones.id,
              productName: headphones.name,
              sku: headphones.sku,
              unitPrice: headphones.price,
              quantity: 1,
              lineTotal: headphones.price,
            },
          ],
        },
        payment: {
          create: {
            paymentMethod: 'CASH_ON_DELIVERY',
            paymentStatus: 'PAID',
            transactionRef: 'COD-2026-1001',
            paidAt: new Date(),
          },
        },
      },
    });
  }

  // 9. Sample Reviews
  await prisma.review.upsert({
    where: {
      userId_productId: {
        userId: customerElena.id,
        productId: productMap['SS-AUD-014'].id,
      },
    },
    update: {},
    create: {
      userId: customerElena.id,
      productId: productMap['SS-AUD-014'].id,
      rating: 5,
      comment: 'Neutral soundstage, zero listening fatigue after four-hour editing sessions.',
      status: 'APPROVED',
    },
  });

  await prisma.review.upsert({
    where: {
      userId_productId: {
        userId: customerAarav.id,
        productId: productMap['SS-HOM-009'].id,
      },
    },
    update: {},
    create: {
      userId: customerAarav.id,
      productId: productMap['SS-HOM-009'].id,
      rating: 4,
      comment: 'Warm glare-free light with solid machined steel base.',
      status: 'PENDING',
    },
  });

  // 10. Admin Notifications
  const existingNotifs = await prisma.notification.count({ where: { userId: adminUser.id } });
  if (existingNotifs === 0) {
    await prisma.notification.createMany({
      data: [
        {
          userId: adminUser.id,
          type: 'LOW_STOCK',
          message: 'Double-Faced Wool Overcoat (SS-APP-021) is low on stock (4 units remaining).',
          isRead: false,
        },
        {
          userId: adminUser.id,
          type: 'OUT_OF_STOCK',
          message: 'Tactile Aluminum Keyboard (SS-AUD-028) is out of stock (0 units).',
          isRead: false,
        },
      ],
    });
  }

  console.log('ShopSphere seed completed successfully.');
}

main()
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
