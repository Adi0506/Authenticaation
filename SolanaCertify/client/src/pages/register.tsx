import { useState } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";

export default function Register() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [userType, setUserType] = useState<string>("verifier");
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
    organizationName: "",
    organizationType: "",
    description: "",
    walletAddress: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (formData.password !== formData.confirmPassword) {
      toast({
        title: "Password Mismatch",
        description: "Passwords do not match",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          role: userType,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Registration failed");
      }

      toast({
        title: "Registration Successful",
        description: userType === "issuer" 
          ? "Your issuer request has been submitted for approval" 
          : "Account created successfully",
      });

      if (userType === "issuer") {
        // Create issuer request
        const issuerResponse = await fetch("/api/issuer/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            organizationName: formData.organizationName,
            organizationType: formData.organizationType,
            contactEmail: formData.email,
            description: formData.description,
          }),
        });
      }

      navigate("/login");
    } catch (error) {
      toast({
        title: "Registration Failed",
        description: error instanceof Error ? error.message : "Registration failed",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const connectWallet = async () => {
    // Mock wallet connection - will be replaced with real Phantom integration
    const mockAddress = "7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU";
    setFormData(prev => ({
      ...prev,
      walletAddress: mockAddress,
    }));
    
    toast({
      title: "Wallet Connected",
      description: `Connected: ${mockAddress.slice(0, 8)}...${mockAddress.slice(-8)}`,
    });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-purple-50 p-4">
      <Card className="w-full max-w-2xl">
        <CardHeader className="text-center">
          <div className="w-16 h-16 bg-primary rounded-lg flex items-center justify-center mx-auto mb-4">
            <i className="fas fa-certificate text-primary-foreground text-2xl"></i>
          </div>
          <CardTitle className="text-3xl">Join SolanaCertify</CardTitle>
          <p className="text-muted-foreground">
            Create your account to start issuing or verifying certificates
          </p>
        </CardHeader>
        
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* User Type Selection */}
            <div className="space-y-3">
              <Label className="text-base font-medium">I am a:</Label>
              <div className="grid grid-cols-3 gap-3">
                <Card 
                  className={`cursor-pointer border-2 transition-colors ${
                    userType === "verifier" ? "border-primary bg-primary/5" : "border-gray-200 hover:border-primary/50"
                  }`}
                  onClick={() => setUserType("verifier")}
                >
                  <CardContent className="p-4 text-center">
                    <i className="fas fa-user-graduate text-2xl mb-2 text-blue-500"></i>
                    <p className="font-medium text-sm">Student/Verifier</p>
                    <p className="text-xs text-muted-foreground">Verify certificates</p>
                  </CardContent>
                </Card>
                
                <Card 
                  className={`cursor-pointer border-2 transition-colors ${
                    userType === "issuer" ? "border-primary bg-primary/5" : "border-gray-200 hover:border-primary/50"
                  }`}
                  onClick={() => setUserType("issuer")}
                >
                  <CardContent className="p-4 text-center">
                    <i className="fas fa-university text-2xl mb-2 text-green-500"></i>
                    <p className="font-medium text-sm">Institution</p>
                    <p className="text-xs text-muted-foreground">Issue certificates</p>
                  </CardContent>
                </Card>
                
                <Card 
                  className={`cursor-pointer border-2 transition-colors ${
                    userType === "employer" ? "border-primary bg-primary/5" : "border-gray-200 hover:border-primary/50"
                  }`}
                  onClick={() => setUserType("employer")}
                >
                  <CardContent className="p-4 text-center">
                    <i className="fas fa-building text-2xl mb-2 text-purple-500"></i>
                    <p className="font-medium text-sm">Employer</p>
                    <p className="text-xs text-muted-foreground">Verify candidates</p>
                  </CardContent>
                </Card>
              </div>
            </div>

            {/* Basic Information */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="username">Username</Label>
                <Input
                  id="username"
                  name="username"
                  type="text"
                  placeholder="Enter username"
                  value={formData.username}
                  onChange={handleInputChange}
                  required
                  data-testid="input-username"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="Enter email"
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                  data-testid="input-email"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  placeholder="Enter password"
                  value={formData.password}
                  onChange={handleInputChange}
                  required
                  data-testid="input-password"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirm Password</Label>
                <Input
                  id="confirmPassword"
                  name="confirmPassword"
                  type="password"
                  placeholder="Confirm password"
                  value={formData.confirmPassword}
                  onChange={handleInputChange}
                  required
                  data-testid="input-confirm-password"
                />
              </div>
            </div>

            {/* Wallet Connection */}
            <div className="space-y-2">
              <Label>Solana Wallet Address</Label>
              <div className="flex gap-2">
                <Input
                  name="walletAddress"
                  placeholder="Connect your Phantom wallet"
                  value={formData.walletAddress}
                  onChange={handleInputChange}
                  readOnly
                  data-testid="input-wallet-address"
                />
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={connectWallet}
                  data-testid="button-connect-wallet"
                >
                  <i className="fas fa-wallet mr-2"></i>
                  Connect
                </Button>
              </div>
            </div>

            {/* Organization Information (for issuers) */}
            {userType === "issuer" && (
              <div className="space-y-4 p-4 bg-muted/50 rounded-lg">
                <h3 className="font-medium">Organization Information</h3>
                
                <div className="space-y-2">
                  <Label htmlFor="organizationName">Organization Name</Label>
                  <Input
                    id="organizationName"
                    name="organizationName"
                    placeholder="Enter organization name"
                    value={formData.organizationName}
                    onChange={handleInputChange}
                    required={userType === "issuer"}
                    data-testid="input-organization-name"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="organizationType">Organization Type</Label>
                  <Select 
                    value={formData.organizationType} 
                    onValueChange={(value) => setFormData(prev => ({...prev, organizationType: value}))}
                  >
                    <SelectTrigger data-testid="select-organization-type">
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="university">University</SelectItem>
                      <SelectItem value="college">College</SelectItem>
                      <SelectItem value="school">School</SelectItem>
                      <SelectItem value="training-center">Training Center</SelectItem>
                      <SelectItem value="certification-body">Certification Body</SelectItem>
                      <SelectItem value="corporate">Corporate</SelectItem>
                      <SelectItem value="government">Government</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    name="description"
                    placeholder="Describe your organization and certification needs"
                    value={formData.description}
                    onChange={handleInputChange}
                    rows={3}
                    data-testid="textarea-description"
                  />
                </div>
              </div>
            )}
            
            <Button 
              type="submit" 
              className="w-full h-12 text-lg" 
              disabled={isLoading}
              data-testid="button-register"
            >
              {isLoading ? (
                <>
                  <i className="fas fa-spinner fa-spin mr-2"></i>
                  Creating Account...
                </>
              ) : (
                <>
                  <i className="fas fa-user-plus mr-2"></i>
                  {userType === "issuer" ? "Request Issuer Access" : "Create Account"}
                </>
              )}
            </Button>
          </form>
          
          <div className="mt-6 text-center text-sm text-muted-foreground">
            <p>
              Already have an account?{" "}
              <Link href="/login">
                <span className="text-primary hover:underline cursor-pointer">Sign in here</span>
              </Link>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}