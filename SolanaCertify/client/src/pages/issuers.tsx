import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { authService } from "@/lib/auth";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";

export default function Issuers() {
  const { hasRole } = useAuth();
  const { toast } = useToast();

  const { data: pendingRequests, isLoading } = useQuery({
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

      // Refresh the data
      window.location.reload();
    } catch (error) {
      toast({
        title: "Action Failed",
        description: "Unable to process request at this time",
        variant: "destructive",
      });
    }
  };

  if (!hasRole("admin")) {
    return (
      <div className="p-6">
        <Card>
          <CardContent className="p-12 text-center">
            <i className="fas fa-lock text-4xl text-muted-foreground mb-4"></i>
            <h3 className="text-lg font-medium mb-2">Access Denied</h3>
            <p className="text-muted-foreground">
              You don't have permission to access this page.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Issuer Management</CardTitle>
          <p className="text-sm text-muted-foreground">
            Review and approve new certificate issuers
          </p>
        </CardHeader>
        
        <CardContent>
          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="animate-pulse bg-muted h-20 rounded-lg" />
              ))}
            </div>
          ) : pendingRequests && pendingRequests.length > 0 ? (
            <div className="space-y-4">
              {pendingRequests.map((request: any) => (
                <div 
                  key={request.id} 
                  className="flex items-center justify-between p-6 bg-muted/50 rounded-lg border"
                  data-testid={`card-issuer-request-${request.id}`}
                >
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 bg-primary rounded-lg flex items-center justify-center">
                      <i className="fas fa-university text-primary-foreground text-xl"></i>
                    </div>
                    <div>
                      <h3 className="font-medium text-lg" data-testid={`text-organization-${request.id}`}>
                        {request.organizationName}
                      </h3>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1">
                        <span data-testid={`text-contact-${request.id}`}>
                          {request.contactEmail}
                        </span>
                        <Badge 
                          className="bg-amber-500 text-white capitalize"
                          data-testid={`badge-organization-type-${request.id}`}
                        >
                          {request.organizationType}
                        </Badge>
                      </div>
                      {request.description && (
                        <p className="text-sm text-muted-foreground mt-2 max-w-md" data-testid={`text-description-${request.id}`}>
                          {request.description}
                        </p>
                      )}
                      <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
                        <i className="fas fa-clock"></i>
                        <span data-testid={`text-submitted-date-${request.id}`}>
                          Submitted {new Date(request.submittedAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <Button 
                      size="sm" 
                      variant="outline"
                      data-testid={`button-view-details-${request.id}`}
                    >
                      <i className="fas fa-eye mr-2"></i>
                      View Details
                    </Button>
                    <Button 
                      size="sm" 
                      className="bg-green-500 hover:bg-green-600"
                      onClick={() => handleApproveIssuer(request.id, true)}
                      data-testid={`button-approve-${request.id}`}
                    >
                      <i className="fas fa-check mr-2"></i>
                      Approve
                    </Button>
                    <Button 
                      size="sm" 
                      variant="destructive"
                      onClick={() => handleApproveIssuer(request.id, false)}
                      data-testid={`button-reject-${request.id}`}
                    >
                      <i className="fas fa-times mr-2"></i>
                      Reject
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <i className="fas fa-check-circle text-6xl text-green-500 mb-4"></i>
              <h3 className="text-lg font-medium mb-2">No pending requests</h3>
              <p className="text-muted-foreground">
                All issuer requests have been processed
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
