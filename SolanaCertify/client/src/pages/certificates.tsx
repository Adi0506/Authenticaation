import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CertificateCard } from "@/components/certificate/certificate-card";
import { authService } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";

export default function Certificates() {
  const { toast } = useToast();

  const { data: certificates, isLoading } = useQuery({
    queryKey: ["/api/certificates"],
    queryFn: async () => {
      const response = await fetch("/api/certificates", {
        headers: authService.getAuthHeaders(),
      });
      if (!response.ok) throw new Error("Failed to fetch certificates");
      return response.json();
    },
  });

  const handleViewCertificate = (certificate: any) => {
    toast({
      title: "View Certificate",
      description: `Opening certificate: ${certificate.title}`,
    });
  };

  const handleVerifyCertificate = (certificate: any) => {
    toast({
      title: "Verify Certificate",
      description: `Verifying certificate: ${certificate.title}`,
    });
  };

  return (
    <div className="p-6 space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Certificates</CardTitle>
              <p className="text-sm text-muted-foreground">
                Manage all certificates in the system
              </p>
            </div>
            <Button data-testid="button-issue-certificate">
              <i className="fas fa-plus mr-2"></i>
              Issue New Certificate
            </Button>
          </div>
        </CardHeader>
        
        <CardContent>
          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="animate-pulse bg-muted h-20 rounded-lg" />
              ))}
            </div>
          ) : certificates && certificates.length > 0 ? (
            <div className="space-y-4">
              {certificates.map((certificate: any) => (
                <CertificateCard
                  key={certificate.id}
                  certificate={certificate}
                  onView={handleViewCertificate}
                  onVerify={handleVerifyCertificate}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <i className="fas fa-certificate text-6xl text-muted-foreground mb-4"></i>
              <h3 className="text-lg font-medium mb-2">No certificates found</h3>
              <p className="text-muted-foreground mb-4">
                Start by issuing your first certificate
              </p>
              <Button data-testid="button-issue-first-certificate">
                <i className="fas fa-plus mr-2"></i>
                Issue Certificate
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
