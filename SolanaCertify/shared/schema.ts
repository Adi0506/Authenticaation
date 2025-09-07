import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, boolean, integer, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  walletAddress: text("wallet_address"),
  role: text("role").notNull().default("verifier"), // admin, issuer, verifier
  isApproved: boolean("is_approved").notNull().default(false),
  organizationName: text("organization_name"),
  organizationType: text("organization_type"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const certificates = pgTable("certificates", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  serialNumber: text("serial_number").notNull().unique(),
  title: text("title").notNull(),
  description: text("description"),
  recipientName: text("recipient_name").notNull(),
  recipientEmail: text("recipient_email").notNull(),
  issuerUserId: varchar("issuer_user_id").notNull().references(() => users.id),
  issuerName: text("issuer_name").notNull(),
  issueDate: timestamp("issue_date").notNull(),
  expirationDate: timestamp("expiration_date"),
  status: text("status").notNull().default("active"), // active, revoked, expired
  blockchainHash: text("blockchain_hash"),
  metadataIpfsCid: text("metadata_ipfs_cid"),
  encryptedCid: text("encrypted_cid"),
  certificateData: jsonb("certificate_data"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const verifications = pgTable("verifications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  certificateId: varchar("certificate_id").notNull().references(() => certificates.id),
  verifierUserId: varchar("verifier_user_id").references(() => users.id),
  verificationMethod: text("verification_method").notNull(), // serial_number, pdf_upload, blockchain
  verificationResult: text("verification_result").notNull(), // valid, invalid, revoked, expired
  verificationData: jsonb("verification_data"),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const issuerRequests = pgTable("issuer_requests", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  organizationName: text("organization_name").notNull(),
  organizationType: text("organization_type").notNull(),
  contactEmail: text("contact_email").notNull(),
  description: text("description"),
  documentsProvided: jsonb("documents_provided"),
  status: text("status").notNull().default("pending"), // pending, approved, rejected
  reviewedBy: varchar("reviewed_by").references(() => users.id),
  reviewNotes: text("review_notes"),
  submittedAt: timestamp("submitted_at").defaultNow(),
  reviewedAt: timestamp("reviewed_at"),
});

// Zod schemas for validation
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const loginSchema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const insertCertificateSchema = createInsertSchema(certificates).omit({
  id: true,
  serialNumber: true,
  createdAt: true,
  updatedAt: true,
});

export const insertVerificationSchema = createInsertSchema(verifications).omit({
  id: true,
  createdAt: true,
});

export const insertIssuerRequestSchema = createInsertSchema(issuerRequests).omit({
  id: true,
  submittedAt: true,
  reviewedAt: true,
});

export const verifyBySerialSchema = z.object({
  serialNumber: z.string().min(1, "Serial number is required"),
});

export const approveIssuerSchema = z.object({
  requestId: z.string().min(1, "Request ID is required"),
  approved: z.boolean(),
  reviewNotes: z.string().optional(),
});

// Types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type LoginCredentials = z.infer<typeof loginSchema>;

export type InsertCertificate = z.infer<typeof insertCertificateSchema>;
export type Certificate = typeof certificates.$inferSelect;

export type InsertVerification = z.infer<typeof insertVerificationSchema>;
export type Verification = typeof verifications.$inferSelect;

export type InsertIssuerRequest = z.infer<typeof insertIssuerRequestSchema>;
export type IssuerRequest = typeof issuerRequests.$inferSelect;
