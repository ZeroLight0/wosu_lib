import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const SALT_ROUNDS = 10;

const CATEGORIES = ["Computer Engineering", "Mathematics", "Literature", "History", "Physics", "Business", "Biology"];

const BOOK_TITLES: Array<{ title: string; author: string; category: string; year: number; publisher: string }> = [
  { title: "Introduction to Algorithms", author: "Thomas H. Cormen", category: "Computer Engineering", year: 2009, publisher: "MIT Press" },
  { title: "Computer Networks", author: "Andrew S. Tanenbaum", category: "Computer Engineering", year: 2010, publisher: "Pearson" },
  { title: "Digital Design and Computer Architecture", author: "David Harris", category: "Computer Engineering", year: 2012, publisher: "Morgan Kaufmann" },
  { title: "Operating System Concepts", author: "Abraham Silberschatz", category: "Computer Engineering", year: 2018, publisher: "Wiley" },
  { title: "Database System Concepts", author: "Henry F. Korth", category: "Computer Engineering", year: 2019, publisher: "McGraw-Hill" },
  { title: "Artificial Intelligence: A Modern Approach", author: "Stuart Russell", category: "Computer Engineering", year: 2020, publisher: "Pearson" },
  { title: "Clean Code", author: "Robert C. Martin", category: "Computer Engineering", year: 2008, publisher: "Prentice Hall" },
  { title: "The Pragmatic Programmer", author: "Andrew Hunt", category: "Computer Engineering", year: 1999, publisher: "Addison-Wesley" },
  { title: "Calculus: Early Transcendentals", author: "James Stewart", category: "Mathematics", year: 2015, publisher: "Cengage" },
  { title: "Linear Algebra and Its Applications", author: "Gilbert Strang", category: "Mathematics", year: 2016, publisher: "Cengage" },
  { title: "Discrete Mathematics and Its Applications", author: "Kenneth H. Rosen", category: "Mathematics", year: 2011, publisher: "McGraw-Hill" },
  { title: "Probability and Statistics", author: "Morris H. DeGroot", category: "Mathematics", year: 2012, publisher: "Pearson" },
  { title: "Engineering Mathematics", author: "K.A. Stroud", category: "Mathematics", year: 2013, publisher: "Palgrave Macmillan" },
  { title: "Things Fall Apart", author: "Chinua Achebe", category: "Literature", year: 1958, publisher: "Heinemann" },
  { title: "Half of a Yellow Sun", author: "Chimamanda Ngozi Adichie", category: "Literature", year: 2006, publisher: "Knopf" },
  { title: "No Longer at Ease", author: "Chinua Achebe", category: "Literature", year: 1960, publisher: "Heinemann" },
  { title: "The Joys of Motherhood", author: "Buchi Emecheta", category: "Literature", year: 1979, publisher: "Allison & Busby" },
  { title: "A Brief History of Time", author: "Stephen Hawking", category: "Physics", year: 1988, publisher: "Bantam" },
  { title: "University Physics", author: "Hugh D. Young", category: "Physics", year: 2015, publisher: "Pearson" },
  { title: "Introduction to Electrodynamics", author: "David J. Griffiths", category: "Physics", year: 2017, publisher: "Cambridge University Press" },
  { title: "Fundamentals of Physics", author: "David Halliday", category: "Physics", year: 2013, publisher: "Wiley" },
  { title: "A History of Nigeria", author: "Toyin Falola", category: "History", year: 2008, publisher: "Cambridge University Press" },
  { title: "The History of Africa", author: "Kevin Shillington", category: "History", year: 2012, publisher: "Palgrave Macmillan" },
  { title: "Guns, Germs, and Steel", author: "Jared Diamond", category: "History", year: 1997, publisher: "W. W. Norton" },
  { title: "Sapiens: A Brief History of Humankind", author: "Yuval Noah Harari", category: "History", year: 2011, publisher: "Harvill Secker" },
  { title: "Principles of Marketing", author: "Philip Kotler", category: "Business", year: 2016, publisher: "Pearson" },
  { title: "The Lean Startup", author: "Eric Ries", category: "Business", year: 2011, publisher: "Crown Business" },
  { title: "Principles of Economics", author: "N. Gregory Mankiw", category: "Business", year: 2017, publisher: "Cengage" },
  { title: "Good to Great", author: "Jim Collins", category: "Business", year: 2001, publisher: "HarperBusiness" },
  { title: "Gray's Anatomy", author: "Henry Gray", category: "Biology", year: 2020, publisher: "Elsevier" },
  { title: "Campbell Biology", author: "Lisa A. Urry", category: "Biology", year: 2016, publisher: "Pearson" },
  { title: "Molecular Biology of the Cell", author: "Bruce Alberts", category: "Biology", year: 2014, publisher: "Garland Science" },
  { title: "The Selfish Gene", author: "Richard Dawkins", category: "Biology", year: 1976, publisher: "Oxford University Press" },
  { title: "Principles of Anatomy and Physiology", author: "Gerard J. Tortora", category: "Biology", year: 2016, publisher: "Wiley" },
];

function randomInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

async function main() {
  console.log("Seeding database...");

  const adminPasswordHash = await bcrypt.hash("Admin@123", SALT_ROUNDS);
  const memberPasswordHash = await bcrypt.hash("Member@123", SALT_ROUNDS);

  const admins = await Promise.all(
    Array.from({ length: 5 }).map((_, i) =>
      prisma.user.create({
        data: {
          fullName: `Admin Librarian ${i + 1}`,
          email: `admin${i + 1}@wosulibrary.edu`,
          username: `admin${i + 1}`,
          passwordHash: adminPasswordHash,
          role: "admin",
          phone: `080100000${i}`,
        },
      }),
    ),
  );

  const members = await Promise.all(
    Array.from({ length: 20 }).map((_, i) =>
      prisma.user.create({
        data: {
          fullName: `Member Student ${i + 1}`,
          email: `member${i + 1}@wosulibrary.edu`,
          username: `member${i + 1}`,
          passwordHash: memberPasswordHash,
          role: "member",
          phone: `081200000${i}`,
        },
      }),
    ),
  );

  const books = [];
  for (const b of BOOK_TITLES) {
    const book = await prisma.book.create({
      data: {
        title: b.title,
        author: b.author,
        category: b.category,
        publisher: b.publisher,
        yearPublished: b.year,
        isbn: `978-${randomInt(1000000000, 1999999999)}`,
        description: `${b.title} by ${b.author}, a core text in ${b.category}.`,
        price: randomInt(15, 60) * 100 + 50, // Naira-scale store price (e.g. ₦1,550–₦6,050)
      },
    });
    books.push(book);

    const copyCount = randomInt(1, 3);
    for (let c = 1; c <= copyCount; c++) {
      await prisma.bookCopy.create({
        data: {
          bookId: book.id,
          copyCode: `${book.id}-C${c}`,
          shelfLocation: `Shelf ${randomInt(1, 40)}`,
          department: b.category,
          status: "available",
        },
      });
    }
  }

  const allCopies = await prisma.bookCopy.findMany();

  // A mix of loans: some active (not due yet), some returned on time, some overdue.
  let copyIndex = 0;
  const now = Date.now();
  const DAY = 24 * 60 * 60 * 1000;

  for (let i = 0; i < 15 && copyIndex < allCopies.length; i++, copyIndex++) {
    const copy = allCopies[copyIndex];
    const member = members[i % members.length];

    if (i % 3 === 0) {
      // Active loan, borrowed recently, not yet due.
      const borrowedAt = new Date(now - 3 * DAY);
      const dueAt = new Date(borrowedAt.getTime() + 14 * DAY);
      await prisma.loan.create({
        data: { copyId: copy.id, userId: member.id, borrowedAt, dueAt, status: "active" },
      });
      await prisma.bookCopy.update({ where: { id: copy.id }, data: { status: "on_loan" } });
    } else if (i % 3 === 1) {
      // Returned on time.
      const borrowedAt = new Date(now - 20 * DAY);
      const dueAt = new Date(borrowedAt.getTime() + 14 * DAY);
      const returnedAt = new Date(borrowedAt.getTime() + 10 * DAY);
      await prisma.loan.create({
        data: { copyId: copy.id, userId: member.id, borrowedAt, dueAt, returnedAt, status: "returned", fineAmount: 0 },
      });
    } else {
      // Overdue and unreturned.
      const borrowedAt = new Date(now - 25 * DAY);
      const dueAt = new Date(borrowedAt.getTime() + 14 * DAY);
      await prisma.loan.create({
        data: { copyId: copy.id, userId: member.id, borrowedAt, dueAt, status: "overdue" },
      });
      await prisma.bookCopy.update({ where: { id: copy.id }, data: { status: "on_loan" } });
    }
  }

  console.log(`Seeded ${admins.length} admins, ${members.length} members, ${books.length} books, ${allCopies.length} copies.`);
  console.log("Sample login: admin -> username 'admin1' / password 'Admin@123'");
  console.log("Sample login: member -> username 'member1' / password 'Member@123'");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
