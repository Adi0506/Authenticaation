import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";

interface VerificationResult {
  valid: boolean;
  certificate?: any;
  status: string;
  message: string;
}

export default function Verify() {
  const { toast } = useToast();
  const [serialNumber, setSerialNumber] = useState("");
  const [verificationResult, setVerificationResult] = useState<VerificationResult | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);

  const handleVerifyBySerial = async () => {
    if (!serialNumber.trim()) {
      toast({
        title: "Validation Error",
        description: "Please enter a certificate serial number",
        variant: "destructive",
      });
      return;
    }

    setIsVerifying(true);
    try {
      const response = await fetch("/api/certificate/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ serialNumber }),
      });

      const result = await response.json();
      setVerificationResult(result);
      
      toast({
        title: result.valid ? "Certificate Valid" : "Verification Complete",
        description: result.message,
        variant: result.valid ? "default" : "destructive",
      });
    } catch (error) {
      toast({
        title: "Verification Failed",
        description: "Unable to verify certificate at this time",
        variant: "destructive",
      });
    } finally {
      setIsVerifying(false);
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
      <Card>
        <CardHeader>
          <CardTitle>Certificate Verification</CardTitle>
          <p className="text-sm text-muted-foreground">
            Verify the authenticity of certificates using multiple methods
          </p>
        </CardHeader>
        
        <CardContent>
          <Tabs defaultValue="serial" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="serial" data-testid="tab-serial-verification">
                Serial Number
              </TabsTrigger>
              <TabsTrigger value="pdf" data-testid="tab-pdf-verification">
                PDF Upload
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="serial" className="space-y-4">
              <div className="space-y-4">
                <div>
                  <Label htmlFor="serial">Certificate Serial Number</Label>
                  <div className="relative mt-2">
                    <Input
                      id="serial"
                      placeholder="Enter serial number (e.g., SC-2025-001)"
                      value={serialNumber}
                      onChange={(e) => setSerialNumber(e.target.value)}
                      data-testid="input-serial-number"
                    />
                    <button className="absolute right-2 top-2 p-1 text-muted-foreground hover:text-foreground">
                      <i className="fas fa-qrcode" title="Scan QR Code"></i>
                    </button>
                  </div>
                </div>
                
                <Button 
                  className="w-full bg-green-500 hover:bg-green-600"
                  onClick={handleVerifyBySerial}
                  disabled={isVerifying}
                  data-testid="button-verify-serial"
                >
                  {isVerifying ? (
                    <>
                      <i className="fas fa-spinner fa-spin mr-2"></i>
                      Verifying...
                    </>
                  ) : (
                    <>
                      <i className="fas fa-shield-check mr-2"></i>
                      Verify Certificate
                    </>
                  )}
                </Button>
              </div>
            </TabsContent>
            
            <TabsContent value="pdf" className="space-y-4">
              <div className="border-2 border-dashed border-border rounded-lg p-8 text-center">
                <i className="fas fa-cloud-upload-alt text-4xl text-muted-foreground mb-4"></i>
                <h3 className="font-medium mb-2">Upload Certificate PDF</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Drop your certificate PDF here or click to browse
                </p>
                <Button variant="outline" data-testid="button-upload-pdf">
                  <i className="fas fa-folder-open mr-2"></i>
                  Choose File
                </Button>
              </div>
              
              <div className="text-center">
                <Button 
                  className="bg-green-500 hover:bg-green-600"
                  disabled
                  data-testid="button-verify-pdf"
                >
                  <i className="fas fa-shield-check mr-2"></i>
                  Verify PDF Certificate
                </Button>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Verification Result */}
      {verificationResult && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <i className={`fas ${verificationResult.valid ? 'fa-check-circle text-green-500' : 'fa-times-circle text-red-500'}`}></i>
              Verification Result
            </CardTitle>
          </CardHeader>
          
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <span className="font-medium">Status:</span>
                <Badge 
                  className={getStatusColor(verificationResult.status)}
                  data-testid="badge-verification-status"
                >
                  {verificationResult.status}
                </Badge>
              </div>
              
              <p className="text-muted-foreground" data-testid="text-verification-message">
                {verificationResult.message}
              </p>
              
              {verificationResult.certificate && (
                <div className="bg-muted/50 rounded-lg p-4 space-y-2">
                  <h4 className="font-medium" data-testid="text-certificate-title">
                    {verificationResult.certificate.title}
                  </h4>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-muted-foreground">Serial Number:</span>
                      <p className="font-medium" data-testid="text-certificate-serial">
                        {verificationResult.certificate.serialNumber}
                      </p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Recipient:</span>
                      <p className="font-medium" data-testid="text-certificate-recipient">
                        {verificationResult.certificate.recipientName}
                      </p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Issuer:</span>
                      <p className="font-medium" data-testid="text-certificate-issuer">
                        {verificationResult.certificate.issuerName}
                      </p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Issue Date:</span>
                      <p className="font-medium" data-testid="text-certificate-date">
                        {new Date(verificationResult.certificate.issueDate).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  
                  {verificationResult.certificate.blockchainHash && (
                    <div className="pt-2 border-t border-border">
                      <span className="text-muted-foreground">Blockchain Hash:</span>
                      <p className="font-mono text-xs break-all" data-testid="text-blockchain-hash">
                        {verificationResult.certificate.blockchainHash}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
