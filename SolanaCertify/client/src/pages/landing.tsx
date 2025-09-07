import { useState } from "react";
import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";

interface VerificationResult {
  valid: boolean;
  certificate?: any;
  status: string;
  message: string;
}

export default function Landing() {
  const { toast } = useToast();
  const [serialNumber, setSerialNumber] = useState("");
  const [verificationResult, setVerificationResult] = useState<VerificationResult | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);

  const handleQuickVerify = async () => {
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

  const features = [
    {
      icon: "fas fa-shield-alt",
      title: "Tamper-Proof",
      description: "Certificates stored immutably on Solana blockchain",
    },
    {
      icon: "fas fa-search",
      title: "Instant Verification",
      description: "Verify authenticity in seconds with serial number",
    },
    {
      icon: "fas fa-users",
      title: "Multi-Role Platform",
      description: "Support for issuers, verifiers, and administrators",
    },
    {
      icon: "fas fa-globe",
      title: "Global Access",
      description: "Access certificates anywhere, anytime",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
                <i className="fas fa-certificate text-primary-foreground"></i>
              </div>
              <div>
                <h1 className="font-bold text-xl">SolanaCertify</h1>
                <p className="text-sm text-muted-foreground">Blockchain Certificate Platform</p>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <Link href="/login">
                <Button variant="ghost" data-testid="button-login">
                  Sign In
                </Button>
              </Link>
              <Link href="/register">
                <Button data-testid="button-register">
                  Get Started
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h1 className="text-5xl font-bold text-gray-900 dark:text-white mb-6">
              Secure Certificate Management
              <br />
              <span className="text-primary">On Solana Blockchain</span>
            </h1>
            <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto mb-8">
              Issue, verify, and manage digital certificates with immutable blockchain storage. 
              Powered by Solana for fast, secure, and tamper-proof certification.
            </p>
            
            <div className="flex items-center justify-center gap-4 mb-12">
              <Badge className="bg-green-100 text-green-800 px-4 py-2">
                <i className="fas fa-check-circle mr-2"></i>
                Blockchain Secured
              </Badge>
              <Badge className="bg-blue-100 text-blue-800 px-4 py-2">
                <i className="fas fa-lightning mr-2"></i>
                Instant Verification
              </Badge>
              <Badge className="bg-purple-100 text-purple-800 px-4 py-2">
                <i className="fas fa-globe mr-2"></i>
                Global Access
              </Badge>
            </div>
          </div>

          {/* Quick Verification Widget */}
          <div className="max-w-2xl mx-auto">
            <Card className="shadow-2xl border-0 bg-white/70 backdrop-blur-sm">
              <CardHeader className="text-center pb-6">
                <CardTitle className="text-2xl">Quick Certificate Verification</CardTitle>
                <p className="text-muted-foreground">
                  Enter a certificate serial number to verify its authenticity instantly
                </p>
              </CardHeader>
              
              <CardContent>
                <div className="space-y-6">
                  <div>
                    <Label htmlFor="serial" className="text-base font-medium">
                      Certificate Serial Number
                    </Label>
                    <div className="relative mt-2">
                      <Input
                        id="serial"
                        placeholder="Enter serial number (e.g., SC-2025-001)"
                        value={serialNumber}
                        onChange={(e) => setSerialNumber(e.target.value)}
                        className="h-12 text-lg"
                        data-testid="input-serial-verification"
                      />
                      <button className="absolute right-3 top-3 p-1 text-muted-foreground hover:text-foreground">
                        <i className="fas fa-qrcode text-xl"></i>
                      </button>
                    </div>
                  </div>
                  
                  <Button 
                    className="w-full h-12 text-lg bg-green-500 hover:bg-green-600"
                    onClick={handleQuickVerify}
                    disabled={isVerifying}
                    data-testid="button-verify-certificate"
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
                  
                  <div className="text-center">
                    <p className="text-sm text-muted-foreground mb-3">Or upload PDF certificate</p>
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-primary transition-colors cursor-pointer">
                      <i className="fas fa-cloud-upload-alt text-3xl text-muted-foreground mb-3"></i>
                      <p className="text-muted-foreground">Drop PDF here or click to browse</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Verification Result */}
            {verificationResult && (
              <Card className="mt-6 shadow-xl">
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
                      <Badge className={getStatusColor(verificationResult.status)}>
                        {verificationResult.status}
                      </Badge>
                    </div>
                    
                    <p className="text-muted-foreground">{verificationResult.message}</p>
                    
                    {verificationResult.certificate && (
                      <div className="bg-muted/50 rounded-lg p-4 space-y-3">
                        <h4 className="font-medium text-lg">{verificationResult.certificate.title}</h4>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <span className="text-muted-foreground">Recipient:</span>
                            <p className="font-medium">{verificationResult.certificate.recipientName}</p>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Issuer:</span>
                            <p className="font-medium">{verificationResult.certificate.issuerName}</p>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Issue Date:</span>
                            <p className="font-medium">
                              {new Date(verificationResult.certificate.issueDate).toLocaleDateString()}
                            </p>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Serial:</span>
                            <p className="font-mono text-sm">{verificationResult.certificate.serialNumber}</p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
              Why Choose SolanaCertify?
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
              Built on cutting-edge blockchain technology for unparalleled security and trust
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <Card key={index} className="border-0 shadow-lg hover:shadow-xl transition-shadow">
                <CardContent className="p-6 text-center">
                  <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    <i className={`${feature.icon} text-primary text-2xl`}></i>
                  </div>
                  <h3 className="font-semibold text-lg mb-2">{feature.title}</h3>
                  <p className="text-muted-foreground text-sm">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl font-bold text-gray-900 dark:text-white mb-6">
            Ready to Get Started?
          </h2>
          <p className="text-xl text-gray-600 dark:text-gray-300 mb-8">
            Join hundreds of organizations already using SolanaCertify
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="border-2 border-blue-200 hover:border-primary transition-colors">
              <CardContent className="p-6 text-center">
                <i className="fas fa-user-graduate text-blue-500 text-3xl mb-4"></i>
                <h3 className="font-semibold text-lg mb-2">For Students</h3>
                <p className="text-muted-foreground mb-4">Verify your certificates instantly</p>
                <Link href="/verify">
                  <Button variant="outline" className="w-full">Start Verifying</Button>
                </Link>
              </CardContent>
            </Card>
            
            <Card className="border-2 border-green-200 hover:border-primary transition-colors">
              <CardContent className="p-6 text-center">
                <i className="fas fa-university text-green-500 text-3xl mb-4"></i>
                <h3 className="font-semibold text-lg mb-2">For Institutions</h3>
                <p className="text-muted-foreground mb-4">Issue secure blockchain certificates</p>
                <Link href="/register">
                  <Button className="w-full">Become an Issuer</Button>
                </Link>
              </CardContent>
            </Card>
            
            <Card className="border-2 border-purple-200 hover:border-primary transition-colors">
              <CardContent className="p-6 text-center">
                <i className="fas fa-building text-purple-500 text-3xl mb-4"></i>
                <h3 className="font-semibold text-lg mb-2">For Employers</h3>
                <p className="text-muted-foreground mb-4">Verify candidate credentials</p>
                <Link href="/verify">
                  <Button variant="outline" className="w-full">Verify Credentials</Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                  <i className="fas fa-certificate text-white text-sm"></i>
                </div>
                <span className="font-bold">SolanaCertify</span>
              </div>
              <p className="text-gray-400 text-sm">
                Secure, blockchain-based certificate management platform
              </p>
            </div>
            
            <div>
              <h4 className="font-semibold mb-3">Platform</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><Link href="/verify"><span className="hover:text-white cursor-pointer">Verify Certificate</span></Link></li>
                <li><Link href="/register"><span className="hover:text-white cursor-pointer">Become Issuer</span></Link></li>
                <li><Link href="/login"><span className="hover:text-white cursor-pointer">Sign In</span></Link></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold mb-3">Support</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><a href="#" className="hover:text-white">Help Center</a></li>
                <li><a href="#" className="hover:text-white">Contact Us</a></li>
                <li><a href="#" className="hover:text-white">Documentation</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold mb-3">Connect</h4>
              <div className="flex space-x-4">
                <a href="#" className="text-gray-400 hover:text-white">
                  <i className="fab fa-twitter"></i>
                </a>
                <a href="#" className="text-gray-400 hover:text-white">
                  <i className="fab fa-github"></i>
                </a>
                <a href="#" className="text-gray-400 hover:text-white">
                  <i className="fab fa-discord"></i>
                </a>
              </div>
            </div>
          </div>
          
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm text-gray-400">
            <p>&copy; 2025 SolanaCertify. Built on Solana blockchain.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}