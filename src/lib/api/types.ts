// ─── Auth Types ──────────────────────────────────────────────────────────────

export interface LoginRequest {
  email: string;
  password: string;
  client_id?: string;
}

export interface LoginResponse {
  status: number;
  message: string;
  token: string;
  user: {
    id: string;
    fullname: string;
    email: string;
    role: string;
    client_id: string;
    isVerified: boolean;
  };
}

export interface RegisterRequest {
  fullname: string;
  email: string;
  password: string;
  contact?: string;
  role?: string;
  client_id?: string;
}

export interface RegisterResponse {
  status: number;
  message: string;
}

export interface VerifyEmailRequest {
  email: string;
  verificationCode: string;
  client_id?: string;
}

export interface ForgotPasswordRequest {
  email: string;
  client_id?: string;
}

export interface ResetPasswordRequest {
  resetToken: string;
  newPassword: string;
  client_id?: string;
}

export interface UpdateProfileRequest {
  fullname?: string;
  email?: string;
  currentPassword?: string;
  newPassword?: string;
  client_id?: string;
}

export interface AddAgentRequest {
  fullname: string;
  email: string;
  password: string;
  client_id: string;
  phone?: string;
  branch_id?: string | number | null;
}

export interface AgentUser {
  id: string;
  email: string;
  fullname: string;
  phone?: string;
  client_id: string;
  branch_id?: string | number | null;
  createdAt: string;
}

// ─── Client Types ────────────────────────────────────────────────────────────

export interface Client {
  id: string;
  businessName: string;
  adminFullName: string;
  adminEmail: string;
  contact: string;
  status: string;
  gatewayFeeOnUsers?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateClientRequest {
  businessName: string;
  adminFullName: string;
  adminEmail: string;
  adminPassword: string;
  contact: string;
}

export interface ClientReport {
  totalVouchers: number;
  activeVouchers: number;
  totalDevices: number;
  totalRevenue: number;
  activePackages: number;
}

// ─── Package Types ───────────────────────────────────────────────────────────

export interface Package {
  id: string;
  title: string;
  period: number; // seconds
  price: number;
  ratelimit?: number;
  agentComissionPercentage: number;
  client_id?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreatePackageRequest {
  clientId: string | number;
  period: number; // seconds
  title: string;
  description: string;
  price: number;
  ratelimit?: number;
  agentComissionPercentage: number;
}

export interface UpdatePackageRequest {
  period?: number;
  title?: string;
  description?: string;
  price?: number;
  ratelimit?: number;
  agentComissionPercentage?: number;
}

// ─── Voucher Types ───────────────────────────────────────────────────────────

export interface Voucher {
  id: string;
  code: string;
  status: 'active' | 'used' | 'expired' | 'revoked';
  package_id: string;
  client_id: string;
  createdAt: string;
  updatedAt: string;
  usedAt?: string;
  expiresAt?: string;
}

export interface CreateVoucherRequest {
  length: number;
  count: number;
  prefix: string;
  package_id: string;
  client_id: string;
  charset: string;
}

// ─── Advert Types ────────────────────────────────────────────────────────────

export interface Advert {
  id: string;
  description: string;
  media: string;
  mediaType: 'image' | 'video';
  client_id: string;
  branch_id?: string | number | null; // null = general (all branches)
  duration: number; // seconds
  endsIn: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateAdvertRequest {
  description: string;
  media?: string;
  mediaType?: 'image' | 'video';
  client_id: string;
  branch_id?: string | number | null; // omit/null = general
  duration: number;
}

export interface UploadAdvertMediaResponse {
  url: string;
  mediaType: 'image' | 'video';
}

// ─── Device Types (Base Operations) ──────────────────────────────────────────

export interface BopDevice {
  id: string;
  status?: string;
  macAddress: string;
  voucher_id: string | number;
  JoinedAt?: string;
  expiresAt: string;
  createdAt?: string;
  updatedAt?: string;
  voucher?: Voucher;
}

// ─── Device Types (Devices Service) ──────────────────────────────────────────

export interface Device {
  id: string;
  name: string;
  type: string;
  status: string;
  macAddress: string;
  ipAddress: string;
  firmwareVersion: string;
  model: string;
  location: string;
  client_id: string;
  lastSeen: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateDeviceRequest {
  name: string;
  type: string;
  macAddress: string;
  publicKey: string;
  model?: string;
  location?: string;
  client_id: string;
}

// ─── Wallet Types ────────────────────────────────────────────────────────────

export interface Wallet {
  id: string;
  userId: string | null;
  ownerType: 'Client' | 'Agent' | 'Admin';
  clientId: string;
  phone: string;
  balance: number;
  createdAt: string;
}

export interface CreateWalletRequest {
  userId: string;
  ownerType: 'Client' | 'Agent' | 'Admin';
  clientId: string;
  phone: string;
}

export interface WalletBalance {
  walletId: string;
  balance: number;
  owner_type: string;
  phone: string;
}

export interface Transaction {
  id: string;
  walletId: string;
  type: string;
  amount: number;
  description: string;
  reference: string;
  status: string;
  createdAt: string;
}

// ─── Withdrawal Types ────────────────────────────────────────────────────────

export interface Withdrawal {
  id: string;
  walletId: string;
  amount: number;
  phone: string;
  provider: 'MTN' | 'Airtel';
  status: string;
  createdAt: string;
}

export interface InitiateWithdrawalRequest {
  walletId: string;
  amount: number;
  phone: string;
  provider: 'MTN' | 'Airtel';
}

// ─── Purchase Types ──────────────────────────────────────────────────────────

export interface PurchasePackageRequest {
  clientId: string;
  packageId: string;
  phone: string;
  provider: string;
}

export interface RecordVoucherSaleRequest {
  clientId: string;
  voucherId: string;
  voucherCode: string;
  amount: number;
  phone: string;
  provider: string;
}

export interface VoucherSale {
  id: string;
  clientId: string;
  voucherId: string;
  voucherCode: string;
  amount: number;
  fee: number;
  netAmount: number;
  phone: string;
  provider: string;
  paymentMethod: 'MobileMoney' | 'Voucher' | 'Cash' | 'Internal' | 'AgentFloat';
  agentId?: string;
  agentCommission?: number;
  branch_id?: string | number | null;
  router_id?: string | null;
  createdAt: string;
}

// ─── Agent Float Types ───────────────────────────────────────────────────────

export interface TopupFloatRequest {
  agentId: string;
  amount: number;
  phone: string;
  provider: 'MTN' | 'Airtel';
}

export interface PurchaseVoucherWithFloatRequest {
  agentId: string;
  clientId: string;
  packageId: string;
  customerPhone?: string;
  customerProvider?: string;
}

export interface Tutorial {
  id: number;
  title: string;
  description: string;
  videoUrl: string;
  order: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

// ─── Agent Account Types ─────────────────────────────────────────────────────

export interface AgentAccount {
  id: string;
  agentId: string;
  agentEmail: string;
  agentFullname: string;
  clientId: string;
  balance: number;
  createdAt: string;
}

export interface CreateAgentAccountRequest {
  agentId: string;
  agentEmail: string;
  agentFullname: string;
  clientId: string;
}

// ─── Report Types ────────────────────────────────────────────────────────────

export interface ReportParams {
  startDate?: string;
  endDate?: string;
  type?: string;
  branchId?: string | number; // filter sales report by branch ('unassigned' supported)
}

export interface TransactionReport {
  transactions: Transaction[];
  summary: {
    total?: number;
    count?: number;
  };
}

export interface SalesReport {
  sales: VoucherSale[];
  summary: {
    totalSales: number;
    totalFees: number;
    netRevenue: number;
    totalRevenue?: number;
    totalServiceFees?: number;
    byPaymentMethod?: Record<string, number>;
    byBranch?: Record<string, BranchEarnings>;
  };
}

export interface WalletStatement {
  entries: Array<Transaction & { runningBalance: number }>;
}

// ─── Router Types (MikroTik) ─────────────────────────────────────────────────

export interface Router {
  id: string;
  name: string;
  ipAddress: string;
  apiPort: number;
  apiUser: string;
  client_id: string;
  branch_id?: string | number | null;
  isConnected: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateRouterRequest {
  name: string;
  publicKey: string;
  apiPort: number;
  apiUser: string;
  apiPassword: string;
  client_id: string;
  branch_id?: string | number | null;
}

export interface HotspotUser {
  '.id': string;
  name: string;
  password?: string;
  profile?: string;
  uptime?: string;
  'bytes-in': string;
  'bytes-out': string;
  'packets-in': string;
  'packets-out': string;
  'limit-uptime'?: string;
  disabled: string;
  dynamic: string;
  default?: string;
  comment?: string;
}

export interface RouterSession {
  username: string;
  macAddress: string;
  ipAddress: string;
  uptime: string;
  bytesIn: number;
  bytesOut: number;
}

export interface RouterStatus {
  uptime: string;
  cpuLoad: number;
  memoryUsed: number;
  memoryFree: number;
  version: string;
}

export interface RouterSystemStats {
  cpuLoad: number;
  memoryUsage: number;
  diskUsage: number;
  uptime: string;
}

export interface InterfaceStats {
  name: string;
  rxBytes: number;
  txBytes: number;
  rxPackets: number;
  txPackets: number;
  running: boolean;
}

export interface DhcpLease {
  address: string;
  macAddress: string;
  hostname: string;
  status: string;
  expiresAfter: string;
}

// ─── Router Device Types (Base Operations) ──────────────────────────────────

export interface RouterDevice {
  id: string;
  name: string;
  macAddress: string;
  ipAddress: string;
  apiPort: number;
  client_id: string;
  createdAt: string;
  updatedAt: string;
  isConnected?: boolean;
  uptime?: string;
  connectedDevices?: number;
}

// ─── Top User Type ───────────────────────────────────────────────────────────

export interface TopUser {
  rank: number;
  phone: string;
  provider: string;
  purchaseCount: number;
  totalSpent: number;
  lastPurchase: string;
}

// ─── Support Ticket Types ─────────────────────────────────────────────────────

export interface TicketMessage {
  id: string;
  content: string;
  sender: 'user' | 'agent' | 'system';
  senderName: string;
  timestamp: number;
  read: boolean;
}

export interface SupportTicket {
  id: number;
  clientId: number;
  subject: string;
  description: string;
  status: 'open' | 'in-progress' | 'waiting' | 'resolved' | 'closed';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  category: string;
  assignedTo?: string;
  messages?: TicketMessage[];
  createdAt: string;
  updatedAt: string;
}

// ─── Pagination ───────────────────────────────────────────────────────────────

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

// ─── Generic API Response ────────────────────────────────────────────────────

export interface ApiResponse<T = unknown> {
  status: number;
  message: string;
  data?: T;
}

// ─── SMS Float Types ──────────────────────────────────────────────────────────

export interface SmsFloatBalance {
  balance:         number;
  smsRemaining:    number;
  smsPricePerUnit: number;
  totalSmsSent:    number;
}

export interface SmsSentLog {
  id:                number;
  recipient:         string;
  voucherCode:       string;
  cost:              number;
  status:            'sent' | 'failed';
  providerReference: string | null;
  sentAt:            string;
}

export interface SmsTopup {
  id:         number;
  amount:     number;
  smsCredits: number;
  phone:      string;
  provider:   string;
  status:     string;
  createdAt:  string;
}

// ─── Branch Types ────────────────────────────────────────────────────────────

export interface Branch {
  id: string;
  client_id: string;
  name: string;
  location?: string | null;
  contact?: string | null;
  status: 'Active' | 'Inactive';
  createdAt: string;
  updatedAt: string;
}

export interface CreateBranchRequest {
  name: string;
  location?: string;
  contact?: string;
}

export interface UpdateBranchRequest {
  name?: string;
  location?: string;
  contact?: string;
  status?: 'Active' | 'Inactive';
}

export interface BranchEarnings {
  sales: number;
  revenue: number;
  mobileMoney: number;
  voucher: number;
  agentFloat: number;
  cash?: number;
  internal?: number;
}

export interface BranchEarningsRow extends BranchEarnings {
  branchId: string | null; // null = unassigned (radius / legacy)
}

export interface BranchTimeseriesPoint {
  bucket: string;
  branchId: string | null;
  revenue: number;
  sales: number;
}

export interface BranchReport {
  branches: BranchEarningsRow[];
  timeseries: BranchTimeseriesPoint[];
  granularity: 'day' | 'week' | 'month';
}
