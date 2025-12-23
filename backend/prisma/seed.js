import { PrismaClient, Role } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("--- Đang xóa dữ liệu cũ... ---");
  // Lưu ý: Xóa theo thứ tự ngược lại của quan hệ để tránh lỗi Foreign Key
  await prisma.credential.deleteMany();
  await prisma.documentation.deleteMany();
  await prisma.tutorial.deleteMany();
  await prisma.studyMaterial.deleteMany();
  await prisma.category.deleteMany();
  await prisma.user.deleteMany();

  console.log("--- Đang tạo dữ liệu mẫu... ---");

  // 1. Tạo Users
  const admin = await prisma.user.create({
    data: {
      email: "admin@bunbo.com",
      role: Role.ADMIN,
    },
  });

  const mod = await prisma.user.create({
    data: {
      email: "mod@bunbo.com",
      role: Role.MOD,
    },
  });

  // 2. Tạo Categories (Cha - Con)
  const backendCat = await prisma.category.create({
    data: {
      name: "Backend Development",
      description: "Các bài học về Node.js, Database, API",
      children: {
        create: [
          { name: "Node.js Basics", description: "Cơ bản về Runtime" },
          { name: "Prisma & Databases", description: "ORM và Postgres" },
        ],
      },
    },
  });

  // 3. Tạo Study Materials
  const material1 = await prisma.studyMaterial.create({
    data: {
      name: "Prisma Documentation",
      url: "https://www.prisma.io/docs",
      type: "Ebook",
      categoryId: backendCat.id,
    },
  });

  // 4. Tạo Tutorials (Kết nối với Category và Material)
  await prisma.tutorial.create({
    data: {
      title: "Hướng dẫn Seed dữ liệu với Prisma",
      slug: "huong-dan-seed-du-lieu-prisma",
      content: "Nội dung chi tiết về cách viết file seed.js...",
      categoryId: backendCat.id,
      relatedMaterials: {
        connect: [{ id: material1.id }], // Kết nối Nhiều-Nhiều
      },
    },
  });

  // 5. Tạo Documentation
  await prisma.documentation.create({
    data: {
      title: "Quy trình Deploy lên Supabase",
      body: "Các bước để đẩy database schema lên Supabase...",
      authorId: admin.id,
      version: "1.0.0",
    },
  });

  // 6. Tạo Credentials
  await prisma.credential.create({
    data: {
      serviceName: "SUPABASE_API_KEY",
      secretValue: "sb_secret_123456",
      description: "Key dùng để truy cập Supabase API",
    },
  });

  console.log("Đã tạo dữ liệu mẫu thành công!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
