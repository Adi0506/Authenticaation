import { type User, type InsertUser, type Certificate, type InsertCertificate, type Verification, type InsertVerification, type IssuerRequest, type InsertIssuerRequest } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // User management
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User | undefined>;
  getIssuerUsers(): Promise<User[]>;

  // Certificate management
  getCertificate(id: string): Promise<Certificate | undefined>;
  getCertificateBySerial(serialNumber: string): Promise<Certificate | undefined>;
  getCertificatesByIssuer(issuerUserId: string): Promise<Certificate[]>;
  getRecentCertificates(limit?: number): Promise<Certificate[]>;
  createCertificate(certificate: InsertCertificate): Promise<Certificate>;
  updateCertificate(id: string, updates: Partial<Certificate>): Promise<Certificate | undefined>;
  getCertificateStats(): Promise<{ total: number; active: number; revoked: number }>;

  // Verification management
  createVerification(verification: InsertVerification): Promise<Verification>;
  getVerificationsByCertificate(certificateId: string): Promise<Verification[]>;
  getVerificationStats(): Promise<{ total: number; successful: number; failed: number }>;

  // Issuer request management
  createIssuerRequest(request: InsertIssuerRequest): Promise<IssuerRequest>;
  getIssuerRequest(id: string): Promise<IssuerRequest | undefined>;
  getPendingIssuerRequests(): Promise<IssuerRequest[]>;
  updateIssuerRequest(id: string, updates: Partial<IssuerRequest>): Promise<IssuerRequest | undefined>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private certificates: Map<string, Certificate>;
  private verifications: Map<string, Verification>;
  private issuerRequests: Map<string, IssuerRequest>;

  constructor() {
    this.users = new Map();
    this.certificates = new Map();
    this.verifications = new Map();
    this.issuerRequests = new Map();
    
    // Initialize with admin user
    this.initializeData();
  }

  private async initializeData() {
    const adminUser: User = {
      id: randomUUID(),
      username: "admin",
      email: "admin@solanacertify.com",
      password: "$2b$10$hashedpassword", // In real app, hash with bcrypt
      walletAddress: "7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU",
      role: "admin",
      isApproved: true,
      organizationName: "SolanaCertify Admin",
      organizationType: "platform",
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.users.set(adminUser.id, adminUser);

    // Add some sample certificates
    const sampleCert1: Certificate = {
      id: randomUUID(),
      serialNumber: "SC-2025-001",
      title: "Full Stack Development Certificate",
      description: "Certificate for completing full stack development course",
      recipientName: "John Smith",
      recipientEmail: "john@example.com",
      issuerUserId: adminUser.id,
      issuerName: "Tech University",
      issueDate: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
      expirationDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 year from now
      status: "active",
      blockchainHash: "5KJp4C4gF8mKp2X3w9vL7sH2Nq8zR9pT6yE3mN1",
      metadataIpfsCid: "QmX7fG2Y3z8K9pL4mN5sH6qR7tE8wV9",
      encryptedCid: "QmZ8hJ3K2L9pM6sT7yQ4bV5cF9gX2",
      certificateData: { course: "Full Stack Development", grade: "A" },
      createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
      updatedAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
    };

    const sampleCert2: Certificate = {
      id: randomUUID(),
      serialNumber: "SC-2025-002",
      title: "Data Science Certification",
      description: "Advanced data science and analytics certification",
      recipientName: "Sarah Johnson",
      recipientEmail: "sarah@example.com",
      issuerUserId: adminUser.id,
      issuerName: "Analytics Institute",
      issueDate: new Date(Date.now() - 5 * 60 * 60 * 1000), // 5 hours ago
      expirationDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
      status: "active",
      blockchainHash: "7MKp5D6hG9nLp3Y4x0wM8tI3Op9zA0qU7zF4oO2",
      metadataIpfsCid: "QmY8gH4Z4a9L0qN7oU8tK7sJ6rF9hY3",
      encryptedCid: "QmA9iK4M3N0rP7tU8zR5dG0jZ4",
      certificateData: { specialization: "Machine Learning", score: 95 },
      createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000),
      updatedAt: new Date(Date.now() - 5 * 60 * 60 * 1000),
    };

    this.certificates.set(sampleCert1.id, sampleCert1);
    this.certificates.set(sampleCert2.id, sampleCert2);

    // Add sample issuer requests
    const sampleRequest1: IssuerRequest = {
      id: randomUUID(),
      userId: randomUUID(),
      organizationName: "Digital Skills Academy",
      organizationType: "education",
      contactEmail: "admin@digitalskills.edu",
      description: "Educational institution offering digital skills courses",
      documentsProvided: { registration: "doc1.pdf", accreditation: "doc2.pdf" },
      status: "pending",
      reviewedBy: null,
      reviewNotes: null,
      submittedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
      reviewedAt: null,
    };

    this.issuerRequests.set(sampleRequest1.id, sampleRequest1);
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.email === email);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = {
      ...insertUser,
      id,
      walletAddress: insertUser.walletAddress || null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.users.set(id, user);
    return user;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    
    const updatedUser = { ...user, ...updates, updatedAt: new Date() };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  async getIssuerUsers(): Promise<User[]> {
    return Array.from(this.users.values()).filter(user => user.role === "issuer" && user.isApproved);
  }

  async getCertificate(id: string): Promise<Certificate | undefined> {
    return this.certificates.get(id);
  }

  async getCertificateBySerial(serialNumber: string): Promise<Certificate | undefined> {
    return Array.from(this.certificates.values()).find(cert => cert.serialNumber === serialNumber);
  }

  async getCertificatesByIssuer(issuerUserId: string): Promise<Certificate[]> {
    return Array.from(this.certificates.values()).filter(cert => cert.issuerUserId === issuerUserId);
  }

  async getRecentCertificates(limit: number = 10): Promise<Certificate[]> {
    return Array.from(this.certificates.values())
      .sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0))
      .slice(0, limit);
  }

  async createCertificate(insertCertificate: InsertCertificate): Promise<Certificate> {
    const id = randomUUID();
    const serialNumber = `SC-${new Date().getFullYear()}-${String(this.certificates.size + 1).padStart(3, "0")}`;
    
    const certificate: Certificate = {
      ...insertCertificate,
      id,
      serialNumber,
      description: insertCertificate.description || null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    this.certificates.set(id, certificate);
    return certificate;
  }

  async updateCertificate(id: string, updates: Partial<Certificate>): Promise<Certificate | undefined> {
    const certificate = this.certificates.get(id);
    if (!certificate) return undefined;
    
    const updatedCertificate = { ...certificate, ...updates, updatedAt: new Date() };
    this.certificates.set(id, updatedCertificate);
    return updatedCertificate;
  }

  async getCertificateStats(): Promise<{ total: number; active: number; revoked: number }> {
    const certificates = Array.from(this.certificates.values());
    return {
      total: certificates.length,
      active: certificates.filter(cert => cert.status === "active").length,
      revoked: certificates.filter(cert => cert.status === "revoked").length,
    };
  }

  async createVerification(insertVerification: InsertVerification): Promise<Verification> {
    const id = randomUUID();
    const verification: Verification = {
      ...insertVerification,
      id,
      verifierUserId: insertVerification.verifierUserId || null,
      verificationData: insertVerification.verificationData || {},
      ipAddress: insertVerification.ipAddress || null,
      userAgent: insertVerification.userAgent || null,
      createdAt: new Date(),
    };
    this.verifications.set(id, verification);
    return verification;
  }

  async getVerificationsByCertificate(certificateId: string): Promise<Verification[]> {
    return Array.from(this.verifications.values()).filter(v => v.certificateId === certificateId);
  }

  async getVerificationStats(): Promise<{ total: number; successful: number; failed: number }> {
    const verifications = Array.from(this.verifications.values());
    return {
      total: verifications.length,
      successful: verifications.filter(v => v.verificationResult === "valid").length,
      failed: verifications.filter(v => v.verificationResult === "invalid").length,
    };
  }

  async createIssuerRequest(insertRequest: InsertIssuerRequest): Promise<IssuerRequest> {
    const id = randomUUID();
    const request: IssuerRequest = {
      ...insertRequest,
      id,
      description: insertRequest.description || null,
      status: insertRequest.status || 'pending',
      documentsProvided: insertRequest.documentsProvided || {},
      reviewedBy: null,
      reviewNotes: null,
      submittedAt: new Date(),
      reviewedAt: null,
    };
    this.issuerRequests.set(id, request);
    return request;
  }

  async getIssuerRequest(id: string): Promise<IssuerRequest | undefined> {
    return this.issuerRequests.get(id);
  }

  async getPendingIssuerRequests(): Promise<IssuerRequest[]> {
    return Array.from(this.issuerRequests.values()).filter(req => req.status === "pending");
  }

  async updateIssuerRequest(id: string, updates: Partial<IssuerRequest>): Promise<IssuerRequest | undefined> {
    const request = this.issuerRequests.get(id);
    if (!request) return undefined;
    
    const updatedRequest = { ...request, ...updates };
    if (updates.status && updates.status !== "pending") {
      updatedRequest.reviewedAt = new Date();
    }
    
    this.issuerRequests.set(id, updatedRequest);
    return updatedRequest;
  }
}

export const storage = new MemStorage();
