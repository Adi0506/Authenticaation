import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CertificateCard } from "@/components/certificate/certificate-card";
import { authService } from "@/lib/auth";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";

interface DashboardStats {
  totalCertificates: number;
  activeCertificates: number;
  revokedCertificates: number;
  activeIssuers: number;
  totalVerifications: number;
  successfulVerifications: number;
  pendingIssuerRequests: number;
  verificationSuccessRate: number;
}

export default function Dashboard() {
  const { user, hasRole } = useAuth();
  const { toast } = useToast();
  const [verificationSerial, setVerificationSerial] = useState("");

  const { data: stats, isLoading: statsLoading } = useQuery<DashboardStats>({
    queryKey: ["/api/dashboard/stats"],
    queryFn: async () => {
      const response = await fetch("/api/dashboard/stats", {
        headers: authService.getAuthHeaders(),
      });
      if (!response.ok) throw new Error("Failed to fetch stats");
      return response.json();
    },
  });

  const { data: certificates, isLoading: certificatesLoading } = useQuery({
    queryKey: ["/api/certificates"],
    queryFn: async () => {
      const response = await fetch("/api/certificates?limit=5", {
        headers: authService.getAuthHeaders(),
      });
      if (!response.ok) throw new Error("Failed to fetch certificates");
      return response.json();
    },
  });

  const { data: pendingRequests, isLoading: requestsLoading } = useQuery({
    queryKey: ["/api/issuer-requests"],
    queryFn: async () => {
      const response = await fetch("/api/issuer-requests", {
        headers: authService.getAuthHeaders(),
      });
      if (!response.ok) throw new Error("Failed to fetch requests");
      return response.json();
    },
    enabled: hasRole("admin"),
  });

  const handleQuickVerify = async () => {
    if (!verificationSerial.trim()) {
      toast({
        title: "Validation Error",
        description: "Please enter a certificate serial number",
        variant: "destructive",
      });
      return;
    }

    try {
      const response = await fetch("/api/verify/serial", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ serialNumber: verificationSerial }),
      });

      const result = await response.json();
      
      toast({
        title: result.valid ? "Certificate Valid" : "Certificate Invalid",
        description: result.message,
        variant: result.valid ? "default" : "destructive",
      });

      if (result.valid) {
        setVerificationSerial("");
      }
    } catch (error) {
      toast({
        title: "Verification Failed",
        description: "Unable to verify certificate at this time",
        variant: "destructive",
      });
    }
  };

  const handleApproveIssuer = async (requestId: string, approved: boolean) => {
    try {
      const response = await fetch(`/api/issuer-requests/${requestId}/review`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...authService.getAuthHeaders(),
        },
        body: JSON.stringify({ approved }),
      });

      if (!response.ok) throw new Error("Failed to review request");

      toast({
        title: `Request ${approved ? "Approved" : "Rejected"}`,
        description: `Issuer request has been ${approved ? "approved" : "rejected"}`,
      });

      // Refresh pending requests
      window.location.reload();
    } catch (error) {
      toast({
        title: "Action Failed",
        description: "Unable to process request at this time",
        variant: "destructive",
      });
    }
  };

  const statCards = [
    {
      title: "Total Certificates",
      value: stats?.totalCertificates || 0,
      growth: "12% this month",
      icon: "fas fa-certificate",
      color: "text-primary",
      bgColor: "bg-primary/10",
    },
    {
      title: "Active Issuers",
      value: stats?.activeIssuers || 0,
      growth: `${stats?.pendingIssuerRequests || 0} pending approval`,
      icon: "fas fa-user-check",
      color: "text-blue-500",
      bgColor: "bg-blue-500/10",
    },
    {
      title: "Verifications",
      value: stats?.totalVerifications || 0,
      growth: `${stats?.verificationSuccessRate || 0}% success rate`,
      icon: "fas fa-shield-check",
      color: "text-green-500",
      bgColor: "bg-green-500/10",
    },
    {
      title: "Blockchain Health",
      value: "Online",
      growth: "0.24s avg response",
      icon: "fas fa-link",
      color: "text-green-500",
      bgColor: "bg-green-500/10",
    },
  ];

  return (
    <div className="p-6 space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => (
          <Card key={index} className="stats-card hover:shadow-md transition-shadow" data-testid={`card-stat-${index}`}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground" data-testid={`text-stat-title-${index}`}>
                    {stat.title}
                  </p>
                  <p className="text-3xl font-bold" data-testid={`text-stat-value-${index}`}>
                    {stat.value}
                  </p>
                  <p className="text-sm text-green-500 mt-1" data-testid={`text-stat-growth-${index}`}>
                    <i className="fas fa-arrow-up mr-1"></i>
                    {stat.growth}
                  </p>
                </div>
                <div className={`w-12 h-12 ${stat.bgColor} rounded-lg flex items-center justify-center`}>
                  <i className={`${stat.icon} ${stat.color} text-xl`}></i>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Certificates */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Recent Certificates</CardTitle>
                  <p className="text-sm text-muted-foreground">
                    Latest certificates issued in the system
                  </p>
                </div>
                <Button data-testid="button-issue-certificate">
                  <i className="fas fa-plus mr-2"></i>
                  Issue Certificate
                </Button>
              </div>
            </CardHeader>
            
            <CardContent>
              {certificatesLoading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="animate-pulse bg-muted h-20 rounded-lg" />
                  ))}
                </div>
              ) : certificates && certificates.length > 0 ? (
                <div className="space-y-4">
                  {certificates.map((certificate: any) => (
                    <CertificateCard
                      key={certificate.id}
                      certificate={certificate}
                      onView={(cert) => toast({ title: "View Certificate", description: `Opening certificate ${cert.title}` })}
                      onVerify={(cert) => toast({ title: "Verify Certificate", description: `Verifying certificate ${cert.title}` })}
                    />
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <i className="fas fa-certificate text-4xl text-muted-foreground mb-4"></i>
                  <p className="text-muted-foreground">No certificates found</p>
                </div>
              )}
              
              <div className="mt-6 text-center">
                <Button variant="ghost" data-testid="button-view-all-certificates">
                  View All Certificates <i className="fas fa-arrow-right ml-1"></i>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="space-y-6">
          {/* Quick Actions Card */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <Button className="w-full justify-start" data-testid="button-issue-new-certificate">
                  <i className="fas fa-plus-circle mr-3"></i>
                  Issue New Certificate
                </Button>
                
                <Button variant="outline" className="w-full justify-start" data-testid="button-verify-certificate">
                  <i className="fas fa-search mr-3"></i>
                  Verify Certificate
                </Button>
                
                {hasRole("admin") && (
                  <Button variant="outline" className="w-full justify-start" data-testid="button-manage-issuers">
                    <i className="fas fa-user-plus mr-3"></i>
                    Manage Issuers
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Quick Verification Widget */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Verification</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="serial">Certificate Serial Number</Label>
                  <div className="relative mt-2">
                    <Input
                      id="serial"
                      placeholder="Enter serial number..."
                      value={verificationSerial}
                      onChange={(e) => setVerificationSerial(e.target.value)}
                      data-testid="input-verification-serial"
                    />
                    <button className="absolute right-2 top-2 p-1 text-muted-foreground hover:text-foreground">
                      <i className="fas fa-qrcode"></i>
                    </button>
                  </div>
                </div>
                
                <Button 
                  className="w-full bg-green-500 hover:bg-green-600"
                  onClick={handleQuickVerify}
                  data-testid="button-quick-verify"
                >
                  <i className="fas fa-shield-check mr-2"></i>
                  Verify Now
                </Button>
                
                <div className="border-t border-border pt-4">
                  <p className="text-sm text-muted-foreground mb-2">Or upload PDF certificate</p>
                  <div className="border-2 border-dashed border-border rounded-lg p-4 text-center hover:border-primary transition-colors cursor-pointer">
                    <i className="fas fa-cloud-upload-alt text-2xl text-muted-foreground mb-2"></i>
                    <p className="text-sm text-muted-foreground">Drop PDF here or click to browse</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Pending Approvals (Admin Only) */}
      {hasRole("admin") && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Pending Issuer Approvals</CardTitle>
                <p className="text-sm text-muted-foreground">
                  Review and approve new certificate issuers
                </p>
              </div>
              <span className="bg-destructive text-destructive-foreground px-3 py-1 rounded-full text-sm font-medium">
                {stats?.pendingIssuerRequests || 0} Pending
              </span>
            </div>
          </CardHeader>
          
          <CardContent>
            {requestsLoading ? (
              <div className="animate-pulse bg-muted h-20 rounded-lg" />
            ) : pendingRequests && pendingRequests.length > 0 ? (
              <div className="space-y-4">
                {pendingRequests.map((request: any) => (
                  <div 
                    key={request.id} 
                    className="flex items-center justify-between p-4 bg-muted/50 rounded-lg"
                    data-testid={`card-issuer-request-${request.id}`}
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-orange-500 rounded-lg flex items-center justify-center">
                        <i className="fas fa-university text-white"></i>
                      </div>
                      <div>
                        <p className="font-medium" data-testid={`text-organization-${request.id}`}>
                          {request.organizationName}
                        </p>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1">
                          <span data-testid={`text-contact-${request.id}`}>
                            {request.contactEmail}
                          </span>
                          <span className="bg-amber-500 text-white px-2 py-1 rounded text-xs capitalize">
                            {request.organizationType}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button 
                        size="sm" 
                        className="bg-green-500 hover:bg-green-600"
                        onClick={() => handleApproveIssuer(request.id, true)}
                        data-testid={`button-approve-${request.id}`}
                      >
                        <i className="fas fa-check mr-1"></i>
                        Approve
                      </Button>
                      <Button 
                        size="sm" 
                        variant="destructive"
                        onClick={() => handleApproveIssuer(request.id, false)}
                        data-testid={`button-reject-${request.id}`}
                      >
                        <i className="fas fa-times mr-1"></i>
                        Reject
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <i className="fas fa-check-circle text-4xl text-green-500 mb-4"></i>
                <p className="text-muted-foreground">No pending requests</p>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
