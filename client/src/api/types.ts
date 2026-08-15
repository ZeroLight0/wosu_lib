export type Role = "member" | "admin";
export type CopyStatus = "available" | "on_loan" | "lost" | "withdrawn";
export type LoanStatus = "active" | "returned" | "overdue";
export type OrderStatus = "pending" | "completed" | "cancelled";

export interface PublicUser {
  id: number;
  fullName: string;
  email: string;
  username: string;
  role: Role;
  phone?: string | null;
  isActive?: boolean;
  createdAt?: string;
}

export interface BookCopy {
  id: number;
  bookId: number;
  copyCode: string;
  shelfLocation: string | null;
  department: string | null;
  status: CopyStatus;
}

export interface Book {
  id: number;
  title: string;
  author: string;
  isbn: string | null;
  publisher: string | null;
  yearPublished: number | null;
  category: string;
  description: string | null;
  coverImageUrl: string | null;
  price: number;
  createdAt: string;
  copies: BookCopy[];
}

export interface Loan {
  id: number;
  copyId: number;
  userId: number;
  borrowedAt: string;
  dueAt: string;
  returnedAt: string | null;
  returnRequestedAt: string | null;
  fineAmount: number;
  finePaid: boolean;
  status: LoanStatus;
  copy: BookCopy & { book: Book };
  user?: PublicUser;
}

export interface OrderItem {
  id: number;
  bookId: number;
  quantity: number;
  unitPrice: number;
  book: Book;
}

export interface Order {
  id: number;
  userId: number;
  orderedAt: string;
  status: OrderStatus;
  totalAmount: number;
  items: OrderItem[];
  user?: PublicUser;
}

export interface OverdueReportRow extends Loan {}

export interface PopularBookRow {
  book: Book;
  loanCount: number;
}

export interface InventoryReport {
  totalBooks: number;
  totalCopies: number;
  byStatus: Array<{ status: CopyStatus; count: number }>;
  byCategory: Array<{ category: string; count: number }>;
}

export interface PublicStats {
  totalBooks: number;
  activeMembers: number;
  booksBorrowed: number;
  overdueBooks: number;
}
