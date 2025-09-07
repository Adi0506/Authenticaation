import { useState, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useSolanaWallet } from "@/hooks/use-solana-wallet";

interface Certificate {
  id: string;
  title: string;
  recipientName: string;
  serialNumber: string;
  issueDate: string;
  status: string;
  blockchainHash?: string;
}

export default function IssuerDashboard() {
  const { toast } = useToast();
  const { user } = useAuth();
  const { isConnected, address, connect } = useSolanaWallet();
  const [isUploading, setIsUploading] = useState(false);
  const [showNewCertDialog, setShowNewCertDialog] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [newCert, setNewCert] = useState({
    title: "",
    recipientName: "",
    recipientEmail: "",
    description: "",
    category: "",
    expiryDate: "",
  });

  const { data: certificates, isLoading: loadingCerts, refetch } = useQuery({
    queryKey: ['/api/certificates'],
  });

  const { data: stats } = useQuery({
    queryKey: ['/api/dashboard/issuer-stats'],
  }) as { data?: { totalIssued?: number; active?: number; verifications?: number; pending?: number } };

  const handleCreateCertificate = async () => {
    if (!isConnected) {
      toast({
        title: "Wallet Not Connected",
        description: "Please connect your Solana wallet to issue certificates",
        variant: "destructive",
      });
      return;
    }

    setIsUploading(true);
    try {
      const response = await fetch("/api/certificates", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({
          ...newCert,
          walletAddress: address,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to create certificate");
      }

      const certificate = await response.json();
      
      toast({
        title: "Certificate Created",
        description: `Certificate ${certificate.serialNumber} has been issued successfully`,
      });

      setNewCert({
        title: "",
        recipientName: "",
        recipientEmail: "",
        description: "",
        category: "",
        expiryDate: "",
      });
      setShowNewCertDialog(false);
      refetch();
    } catch (error) {
      toast({
        title: "Creation Failed",
        description: error instanceof Error ? error.message : "Failed to create certificate",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
    }
  };

  const handlePDFUpload = async (file: File) => {
    if (!isConnected) {
      await connect();
    }

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append("certificate", file);
      formData.append("walletAddress", address || "");

      const response = await fetch("/api/certificates/upload", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${localStorage.getItem("token")}`,
        },
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Failed to upload certificate");
      }

      const result = await response.json();
      
      toast({
        title: "Certificate Uploaded",
        description: `Certificate uploaded successfully with serial: ${result.serialNumber}`,
      });

      refetch();
    } catch (error) {
      toast({
        title: "Upload Failed",
        description: error instanceof Error ? error.message : "Failed to upload certificate",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type === "application/pdf") {
      handlePDFUpload(file);
    } else {
      toast({
        title: "Invalid File",
        description: "Please upload a PDF file",
        variant: "destructive",
      });
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-500 text-white";
      case "revoked":
        return "bg-destructive text-destructive-foreground";
      case "expired":
        return "bg-yellow-500 text-white";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Certificate Management</h1>
          <p className="text-muted-foreground">Issue and manage digital certificates on blockchain</p>
        </div>
        
        <div className="flex items-center gap-4">
          {!isConnected ? (
            <Button onClick={connect} variant="outline" data-testid="button-connect-wallet">
              <i className="fas fa-wallet mr-2"></i>
              Connect Wallet
            </Button>
          ) : (
            <div className="flex items-center gap-2 bg-green-50 px-3 py-2 rounded-lg">
              <i className="fas fa-check-circle text-green-500"></i>
              <span className="text-sm font-medium">
                {address?.slice(0, 8)}...{address?.slice(-8)}
              </span>
            </div>
          )}
          
          <Dialog open={showNewCertDialog} onOpenChange={setShowNewCertDialog}>
            <DialogTrigger asChild>
              <Button data-testid="button-new-certificate">
                <i className="fas fa-plus mr-2"></i>
                New Certificate
              </Button>
            </DialogTrigger>
            
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Issue New Certificate</DialogTitle>
              </DialogHeader>
              
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="title">Certificate Title</Label>
                    <Input
                      id="title"
                      placeholder="e.g., Course Completion Certificate"
                      value={newCert.title}
                      onChange={(e) => setNewCert({...newCert, title: e.target.value})}
                      data-testid="input-cert-title"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="category">Category</Label>
                    <Input
                      id="category"
                      placeholder="e.g., Education, Training"
                      value={newCert.category}
                      onChange={(e) => setNewCert({...newCert, category: e.target.value})}
                      data-testid="input-cert-category"
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="recipientName">Recipient Name</Label>
                    <Input
                      id="recipientName"
                      placeholder="Full name of recipient"
                      value={newCert.recipientName}
                      onChange={(e) => setNewCert({...newCert, recipientName: e.target.value})}
                      data-testid="input-recipient-name"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="recipientEmail">Recipient Email</Label>
                    <Input
                      id="recipientEmail"
                      type="email"
                      placeholder="recipient@example.com"
                      value={newCert.recipientEmail}
                      onChange={(e) => setNewCert({...newCert, recipientEmail: e.target.value})}
                      data-testid="input-recipient-email"
                    />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    placeholder="Brief description of the certificate"
                    value={newCert.description}
                    onChange={(e) => setNewCert({...newCert, description: e.target.value})}
                    rows={3}
                    data-testid="textarea-cert-description"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="expiryDate">Expiry Date (Optional)</Label>
                  <Input
                    id="expiryDate"
                    type="date"
                    value={newCert.expiryDate}
                    onChange={(e) => setNewCert({...newCert, expiryDate: e.target.value})}
                    data-testid="input-expiry-date"
                  />
                </div>
                
                <div className="flex justify-end gap-2 pt-4">
                  <Button 
                    variant="outline" 
                    onClick={() => setShowNewCertDialog(false)}
                  >
                    Cancel
                  </Button>
                  <Button 
                    onClick={handleCreateCertificate}
                    disabled={isUploading || !newCert.title || !newCert.recipientName}
                    data-testid="button-create-certificate"
                  >
                    {isUploading ? (
                      <>
                        <i className="fas fa-spinner fa-spin mr-2"></i>
                        Creating...
                      </>
                    ) : (
                      <>
                        <i className="fas fa-certificate mr-2"></i>
                        Issue Certificate
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                <i className="fas fa-certificate text-primary text-xl"></i>
              </div>
              <div>
                <p className="text-2xl font-bold" data-testid="stat-total-certificates">
                  {(stats as any)?.totalIssued || 0}
                </p>
                <p className="text-sm text-muted-foreground">Total Issued</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-green-500/10 rounded-lg flex items-center justify-center">
                <i className="fas fa-check-circle text-green-500 text-xl"></i>
              </div>
              <div>
                <p className="text-2xl font-bold text-green-600" data-testid="stat-active-certificates">
                  {(stats as any)?.active || 0}
                </p>
                <p className="text-sm text-muted-foreground">Active</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-blue-500/10 rounded-lg flex items-center justify-center">
                <i className="fas fa-eye text-blue-500 text-xl"></i>
              </div>
              <div>
                <p className="text-2xl font-bold text-blue-600" data-testid="stat-verifications">
                  {(stats as any)?.verifications || 0}
                </p>
                <p className="text-sm text-muted-foreground">Verifications</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-yellow-500/10 rounded-lg flex items-center justify-center">
                <i className="fas fa-clock text-yellow-500 text-xl"></i>
              </div>
              <div>
                <p className="text-2xl font-bold text-yellow-600" data-testid="stat-pending">
                  {(stats as any)?.pending || 0}
                </p>
                <p className="text-sm text-muted-foreground">Pending</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Upload Area */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <i className="fas fa-cloud-upload-alt text-primary"></i>
            Bulk Certificate Upload
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Upload PDF certificates to automatically extract data and issue on blockchain
          </p>
        </CardHeader>
        
        <CardContent>
          <div className="border-2 border-dashed border-border rounded-lg p-8 text-center">
            <i className="fas fa-file-pdf text-4xl text-muted-foreground mb-4"></i>
            <h3 className="font-medium mb-2">Upload Certificate PDFs</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Drag and drop certificate PDFs here, or click to browse
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf"
              onChange={handleFileUpload}
              className="hidden"
              multiple
              data-testid="input-file-upload"
            />
            <Button 
              variant="outline" 
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
              data-testid="button-choose-files"
            >
              {isUploading ? (
                <>
                  <i className="fas fa-spinner fa-spin mr-2"></i>
                  Uploading...
                </>
              ) : (
                <>
                  <i className="fas fa-folder-open mr-2"></i>
                  Choose Files
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Certificate List */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Certificates</CardTitle>
          <p className="text-sm text-muted-foreground">
            Manage and track all issued certificates
          </p>
        </CardHeader>
        
        <CardContent>
          {loadingCerts ? (
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="bg-muted/50 rounded-lg p-4 animate-pulse">
                  <div className="h-4 bg-muted rounded w-1/3 mb-2"></div>
                  <div className="h-3 bg-muted rounded w-1/2"></div>
                </div>
              ))}
            </div>
          ) : (certificates as Certificate[])?.length === 0 ? (
            <div className="text-center py-8">
              <i className="fas fa-certificate text-4xl text-muted-foreground mb-4"></i>
              <h3 className="font-medium mb-2">No Certificates Issued</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Start issuing certificates to see them here
              </p>
              <Button onClick={() => setShowNewCertDialog(true)}>
                <i className="fas fa-plus mr-2"></i>
                Issue First Certificate
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {(certificates as Certificate[])?.map((cert: Certificate) => (
                <div 
                  key={cert.id} 
                  className="flex items-center justify-between p-4 bg-muted/50 rounded-lg hover:bg-muted/70 transition-colors"
                  data-testid={`certificate-${cert.id}`}
                >
                  <div className="flex-1">
                    <h4 className="font-medium">{cert.title}</h4>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span>Serial: {cert.serialNumber}</span>
                      <span>Recipient: {cert.recipientName}</span>
                      <span>Issued: {new Date(cert.issueDate).toLocaleDateString()}</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <Badge className={getStatusColor(cert.status)}>
                      {cert.status}
                    </Badge>
                    
                    {cert.blockchainHash && (
                      <Button variant="ghost" size="sm" data-testid={`button-view-${cert.id}`}>
                        <i className="fas fa-external-link-alt mr-2"></i>
                        View on Chain
                      </Button>
                    )}
                    
                    <Button variant="ghost" size="sm" data-testid={`button-download-${cert.id}`}>
                      <i className="fas fa-download"></i>
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}