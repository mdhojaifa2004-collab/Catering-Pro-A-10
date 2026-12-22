export type Role = "customer" | "manager" | "admin";

export type PackageStatus = "published" | "draft" | "archived";

export type BookingStatus =
  | "pending"
  | "confirmed"
  | "preparation"
  | "in_progress"
  | "completed"
  | "rejected"
  | "cancelled";

export type PaymentStatus = "unpaid" | "pending" | "paid" | "refunded" | "failed";

export type TransactionStatus = "successful" | "pending" | "failed" | "refunded";

export type PaymentMethod = "Card" | "bKash" | "Nagad" | "Bank Transfer";

export type ManagerStatus = "active" | "inactive";

export interface MenuItem {
  id: string;
  name: string;
  category: string;
  description: string;
  image?: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  icon: "heart" | "briefcase" | "cake" | "sun" | "home";
}

export interface Manager {
  id: string;
  userId: string;
  name: string;
  email: string;
  phone: string;
  businessName: string;
  businessDescription: string;
  businessAddress: string;
  contactNumber: string;
  avatar: string;
  businessImage: string;
  status: ManagerStatus;
  joinedAt: string;
  rating: number;
  reviewCount: number;
  responseTime: string;
  since: string;
}

export interface CateringPackage {
  id: string;
  title: string;
  description: string;
  categoryId: string;
  managerId: string;
  image: string;
  gallery: string[];
  pricePerPerson: number;
  minGuests: number;
  maxGuests: number;
  status: PackageStatus;
  featured: boolean;
  additionalInfo: string[];
  menu: MenuItem[];
  rating: number;
  reviewCount: number;
  location: string;
  tags: string[];
  createdAt: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  address?: string;
  avatar?: string;
  role: Role;
  status: "active" | "inactive";
  joinedAt: string;
  managerId?: string;
}

export interface Booking {
  id: string;
  reference: string;
  customerId: string;
  /** Customer email from MongoDB; shown to managers and admins. */
  customerEmail?: string;
  packageId: string;
  /** Package title snapshot from MongoDB, when the package was removed. */
  packageName?: string;
  managerId: string;
  eventType: string;
  eventDate: string;
  location: string;
  guestCount: number;
  specialRequirements: string;
  pricePerPerson: number;
  totalAmount: number;
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  createdAt: string;
  updatedAt: string;
  transactionId?: string;
}

export interface Transaction {
  id: string;
  bookingId: string;
  customerId: string;
  managerId: string;
  packageName: string;
  amount: number;
  method: PaymentMethod;
  date: string;
  status: TransactionStatus;
  cardLast4?: string;
  note?: string;
}

export interface StoreState {
  version: number;
  users: User[];
  managers: Manager[];
  categories: Category[];
  packages: CateringPackage[];
  bookings: Booking[];
  transactions: Transaction[];
  currentUserId: string | null;
}

export interface PackageInput {
  id?: string;
  /** Only admins may assign a package to another manager. */
  managerId?: string;
  title: string;
  description: string;
  categoryId: string;
  image: string;
  gallery?: string[];
  pricePerPerson: number;
  minGuests: number;
  maxGuests?: number;
  additionalInfo: string[];
  menu: MenuItem[];
  location?: string;
  tags?: string[];
  status?: PackageStatus;
}
