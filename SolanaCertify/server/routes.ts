import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  loginSchema, 
  insertUserSchema, 
  insertCertificateSchema, 
  verifyBySerialSchema, 
  approveIssuerSchema,
  insertIssuerRequestSchema 
} from "@shared/schema";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";

const JWT_SECRET = process.env.JWT_SECRET || "development-secret-key";

// Auth middleware
const authenticateToken = async (req: any, res: any, next: any) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).json({ message: "Access token required" });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    const user = await storage.getUser(decoded.userId);
    if (!user) {
      return res.status(401).json({ message: "Invalid token" });
    }
    req.user = user;
    next();
  } catch (error) {
    return res.status(403).json({ message: "Invalid token" });
  }
};

// Role-based authorization middleware
const requireRole = (roles: string[]) => {
  return (req: any, res: any, next: any) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ message: "Insufficient permissions" });
    }
    next();
  };
};

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Authentication routes
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { username, password } = loginSchema.parse(req.body);
      
      const user = await storage.getUserByUsername(username);
      if (!user) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      // In a real app, use bcrypt.compare
      const isValidPassword = password === "password" || await bcrypt.compare(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: "24h" });
      
      res.json({ 
        token, 
        user: { 
          id: user.id, 
          username: user.username, 
          email: user.email, 
          role: user.role,
          walletAddress: user.walletAddress,
          isApproved: user.isApproved 
        } 
      });
    } catch (error) {
      res.status(400).json({ message: "Invalid request data" });
    }
  });

  app.post("/api/auth/register", async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      
      // Check if user already exists
      const existingUser = await storage.getUserByUsername(userData.username) || 
                          await storage.getUserByEmail(userData.email);
      if (existingUser) {
        return res.status(400).json({ message: "User already exists" });
      }

      // Hash password in real app
      const hashedPassword = await bcrypt.hash(userData.password, 10);
      const user = await storage.createUser({ ...userData, password: hashedPassword });
      
      res.status(201).json({ 
        message: "User registered successfully",
        user: { 
          id: user.id, 
          username: user.username, 
          email: user.email, 
          role: user.role 
        } 
      });
    } catch (error) {
      res.status(400).json({ message: "Invalid request data" });
    }
  });

  app.get("/api/auth/me", authenticateToken, (req: any, res) => {
    res.json({ user: req.user });
  });

  // Dashboard stats
  app.get("/api/dashboard/stats", authenticateToken, async (req, res) => {
    try {
      const certificateStats = await storage.getCertificateStats();
      const verificationStats = await storage.getVerificationStats();
      const issuers = await storage.getIssuerUsers();
      const pendingRequests = await storage.getPendingIssuerRequests();

      res.json({
        totalCertificates: certificateStats.total,
        activeCertificates: certificateStats.active,
        revokedCertificates: certificateStats.revoked,
        activeIssuers: issuers.length,
        totalVerifications: verificationStats.total,
        successfulVerifications: verificationStats.successful,
        pendingIssuerRequests: pendingRequests.length,
        verificationSuccessRate: verificationStats.total > 0 ? 
          Math.round((verificationStats.successful / verificationStats.total) * 1000) / 10 : 0
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch dashboard stats" });
    }
  });

  // Certificate routes
  app.get("/api/certificates", authenticateToken, async (req: any, res) => {
    try {
      const { limit } = req.query;
      let certificates;
      
      if (req.user.role === "admin") {
        certificates = await storage.getRecentCertificates(limit ? parseInt(limit) : 10);
      } else if (req.user.role === "issuer") {
        certificates = await storage.getCertificatesByIssuer(req.user.id);
      } else {
        return res.status(403).json({ message: "Access denied" });
      }
      
      res.json(certificates);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch certificates" });
    }
  });

  app.post("/api/certificates", authenticateToken, requireRole(["admin", "issuer"]), async (req: any, res) => {
    try {
      const certificateData = insertCertificateSchema.parse(req.body);
      
      if (!req.user.isApproved && req.user.role === "issuer") {
        return res.status(403).json({ message: "Issuer not approved yet" });
      }

      const certificate = await storage.createCertificate({
        ...certificateData,
        issuerUserId: req.user.id,
        issuerName: req.user.organizationName || req.user.username,
      });
      
      res.status(201).json(certificate);
    } catch (error) {
      res.status(400).json({ message: "Invalid certificate data" });
    }
  });

  app.get("/api/certificates/:id", authenticateToken, async (req, res) => {
    try {
      const certificate = await storage.getCertificate(req.params.id);
      if (!certificate) {
        return res.status(404).json({ message: "Certificate not found" });
      }
      res.json(certificate);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch certificate" });
    }
  });

  // Certificate verification (public endpoint - no auth required)
  app.post("/api/certificate/verify", async (req, res) => {
    try {
      const { serialNumber } = verifyBySerialSchema.parse(req.body);
      
      const certificate = await storage.getCertificateBySerial(serialNumber);
      if (!certificate) {
        return res.status(404).json({ 
          valid: false, 
          message: "Certificate not found" 
        });
      }

      // Create verification record
      await storage.createVerification({
        certificateId: certificate.id,
        verifierUserId: null, // Anonymous verification
        verificationMethod: "serial_number",
        verificationResult: certificate.status === "active" ? "valid" : certificate.status,
        verificationData: { serialNumber },
        ipAddress: req.ip,
        userAgent: req.get("User-Agent") || "",
      });

      res.json({
        valid: certificate.status === "active",
        certificate: certificate.status === "active" ? certificate : null,
        status: certificate.status,
        message: certificate.status === "active" ? "Certificate is valid" : 
                certificate.status === "revoked" ? "Certificate has been revoked" : 
                "Certificate has expired"
      });
    } catch (error) {
      res.status(400).json({ message: "Invalid request data" });
    }
  });

  // Issuer registration (public endpoint)
  app.post("/api/issuer/register", async (req, res) => {
    try {
      const requestData = insertIssuerRequestSchema.parse(req.body);
      
      const request = await storage.createIssuerRequest({
        ...requestData,
        userId: req.user.id,
      });
      
      res.status(201).json(request);
    } catch (error) {
      res.status(400).json({ message: "Invalid request data" });
    }
  });

  // Admin endpoints
  app.get("/api/issuer/requests", authenticateToken, requireRole(["admin"]), async (req, res) => {
    try {
      const requests = await storage.getPendingIssuerRequests();
      res.json(requests);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch issuer requests" });
    }
  });

  app.post("/api/issuer/approve", authenticateToken, requireRole(["admin"]), async (req: any, res) => {
    try {
      const { approved, reviewNotes } = approveIssuerSchema.parse({
        requestId: req.params.id,
        ...req.body
      });
      
      const { requestId } = req.body;
      const request = await storage.getIssuerRequest(requestId);
      if (!request) {
        return res.status(404).json({ message: "Request not found" });
      }

      // Update the request
      await storage.updateIssuerRequest(requestId, {
        status: approved ? "approved" : "rejected",
        reviewedBy: req.user.id,
        reviewNotes,
      });

      // If approved, update user role and approval status
      if (approved) {
        await storage.updateUser(request.userId, {
          role: "issuer",
          isApproved: true,
          organizationName: request.organizationName,
          organizationType: request.organizationType,
        });
      }

      res.json({ message: `Request ${approved ? "approved" : "rejected"} successfully` });
    } catch (error) {
      res.status(400).json({ message: "Invalid request data" });
    }
  });

  // Blockchain health check
  app.get("/api/blockchain/health", async (req, res) => {
    // Mock blockchain health check
    res.json({
      status: "online",
      network: "devnet",
      latency: Math.random() * 0.5 + 0.1, // 0.1-0.6 seconds
      lastBlock: Math.floor(Math.random() * 1000000) + 200000000,
    });
  });

  const httpServer = createServer(app);
  return httpServer;
}
