import { Certificate } from "@shared/schema";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatDistanceToNow } from "date-fns";

interface CertificateCardProps {
  certificate: Certificate;
  onView?: (certificate: Certificate) => void;
  onVerify?: (certificate: Certificate) => void;
}

export function CertificateCard({ certificate, onView, onVerify }: CertificateCardProps) {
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

  const getIconColor = (title: string) => {
    // Simple hash function to generate consistent colors
    let hash = 0;
    for (let i = 0; i < title.length; i++) {
      hash = title.charCodeAt(i) + ((hash << 5) - hash);
    }
    const colors = ["bg-primary", "bg-blue-500", "bg-purple-500", "bg-green-500", "bg-orange-500"];
    return colors[Math.abs(hash) % colors.length];
  };

  return (
    <Card className="hover:bg-muted/50 transition-colors" data-testid={`card-certificate-${certificate.id}`}>
      <CardContent className="p-4">
        <div className="flex items-center gap-4">
          <div className={`w-10 h-10 ${getIconColor(certificate.title)} rounded-lg flex items-center justify-center flex-shrink-0`}>
            <i className="fas fa-certificate text-white"></i>
          </div>
          
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="font-medium truncate" data-testid={`text-certificate-title-${certificate.id}`}>
                {certificate.title}
              </h3>
              <Badge 
                className={getStatusColor(certificate.status)}
                data-testid={`badge-certificate-status-${certificate.id}`}
              >
                {certificate.status}
              </Badge>
            </div>
            
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <span data-testid={`text-certificate-recipient-${certificate.id}`}>
                {certificate.recipientName}
              </span>
              <span data-testid={`text-certificate-issuer-${certificate.id}`}>
                {certificate.issuerName}
              </span>
              <span data-testid={`text-certificate-date-${certificate.id}`}>
                {certificate.createdAt ? formatDistanceToNow(new Date(certificate.createdAt), { addSuffix: true }) : 'Unknown'}
              </span>
            </div>
            
            <div className="mt-2 text-xs text-muted-foreground">
              <span data-testid={`text-certificate-serial-${certificate.id}`}>
                Serial: {certificate.serialNumber}
              </span>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => onView?.(certificate)}
              data-testid={`button-view-certificate-${certificate.id}`}
            >
              <i className="fas fa-eye"></i>
            </Button>
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => onVerify?.(certificate)}
              data-testid={`button-verify-certificate-${certificate.id}`}
            >
              <i className="fas fa-link"></i>
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
