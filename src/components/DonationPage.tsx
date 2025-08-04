import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Heart, CreditCard, Building, Smartphone } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export const DonationPage = () => {
  const { toast } = useToast();

  const handleStripePayment = () => {
    // Open Stripe payment link in new tab
    window.open('https://buy.stripe.com/3cIbIUgvx6zmaTjdIPco000', '_blank');
    toast({
      title: "Redirecting to Stripe",
      description: "Opening secure payment page in new tab",
    });
  };

  const handlePayPalPayment = () => {
    // Open PayPal payment link in new tab
    window.open('https://www.paypal.com/paypalme/mermanconservation', '_blank');
    toast({
      title: "Redirecting to PayPal",
      description: "Opening PayPal payment page in new tab",
    });
  };

  const copyBankDetails = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied to Clipboard",
      description: "Bank details have been copied",
    });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center">
        <div className="text-6xl mb-4 animate-float">🌊💙</div>
        <h2 className="text-3xl font-bold bg-gradient-ocean bg-clip-text text-transparent mb-4">
          Support Marine Conservation
        </h2>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Help us protect our oceans and marine life. Your donation supports conservation efforts, 
          research, and educational programs to preserve marine ecosystems for future generations.
        </p>
      </div>

      {/* Donation Methods */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Stripe Payment */}
        <Card className="shadow-marine hover:shadow-float transition-all">
          <CardHeader className="text-center">
            <CreditCard className="w-12 h-12 mx-auto text-ocean-light mb-3" />
            <CardTitle className="text-ocean-dark">Credit Card</CardTitle>
          </CardHeader>
          <CardContent className="text-center space-y-4">
            <p className="text-muted-foreground">
              Secure payment with Stripe
            </p>
            <Button 
              onClick={handleStripePayment}
              className="w-full bg-gradient-ocean hover:opacity-90 shadow-float"
            >
              <Heart className="w-4 h-4 mr-2" />
              Donate with Card
            </Button>
          </CardContent>
        </Card>

        {/* PayPal Payment */}
        <Card className="shadow-marine hover:shadow-float transition-all">
          <CardHeader className="text-center">
            <Smartphone className="w-12 h-12 mx-auto text-coral mb-3" />
            <CardTitle className="text-ocean-dark">PayPal</CardTitle>
          </CardHeader>
          <CardContent className="text-center space-y-4">
            <p className="text-muted-foreground">
              Quick and easy PayPal donation
            </p>
            <Button 
              onClick={handlePayPalPayment}
              className="w-full bg-coral hover:bg-coral/90 text-white shadow-float"
            >
              <Heart className="w-4 h-4 mr-2" />
              Donate with PayPal
            </Button>
          </CardContent>
        </Card>

        {/* Bank Transfer */}
        <Card className="shadow-marine hover:shadow-float transition-all">
          <CardHeader className="text-center">
            <Building className="w-12 h-12 mx-auto text-seaweed mb-3" />
            <CardTitle className="text-ocean-dark">Bank Transfer</CardTitle>
          </CardHeader>
          <CardContent className="text-center space-y-4">
            <p className="text-muted-foreground">
              Direct bank transfer
            </p>
            <div className="text-left space-y-2 p-3 bg-wave-foam rounded-lg">
              <div className="text-sm">
                <strong>Account Holder:</strong> Christos Taklis
              </div>
              <div className="text-sm">
                <strong>Bank:</strong> Wise (formerly TransferWise)
              </div>
              <div className="text-sm">
                <strong>IBAN:</strong> 
                <button 
                  onClick={() => copyBankDetails('GB28 TRWI 2314 7048 2178 15')}
                  className="ml-2 px-2 py-1 bg-ocean-light/10 rounded text-ocean-dark hover:bg-ocean-light/20"
                >
                  GB28 TRWI 2314 7048 2178 15
                </button>
              </div>
              <div className="text-sm">
                <strong>BIC/SWIFT:</strong>
                <button 
                  onClick={() => copyBankDetails('TRWIGB2LXXX')}
                  className="ml-2 px-2 py-1 bg-ocean-light/10 rounded text-ocean-dark hover:bg-ocean-light/20"
                >
                  TRWIGB2LXXX
                </button>
              </div>
              <div className="text-sm">
                <strong>Reference:</strong> Donation + Your Name
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              Click on IBAN or SWIFT to copy
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Impact Section */}
      <Card className="shadow-marine">
        <CardHeader>
          <CardTitle className="text-center text-ocean-dark">
            Your Impact on Marine Conservation
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
            <div className="space-y-2">
              <div className="text-3xl">🐠</div>
              <h4 className="font-semibold text-ocean-dark">Species Protection</h4>
              <p className="text-sm text-muted-foreground">
                Supporting research and protection of endangered marine species
              </p>
            </div>
            <div className="space-y-2">
              <div className="text-3xl">🌊</div>
              <h4 className="font-semibold text-ocean-dark">Ocean Cleanup</h4>
              <p className="text-sm text-muted-foreground">
                Funding cleanup initiatives and plastic pollution reduction
              </p>
            </div>
            <div className="space-y-2">
              <div className="text-3xl">📚</div>
              <h4 className="font-semibold text-ocean-dark">Education</h4>
              <p className="text-sm text-muted-foreground">
                Creating awareness and educational programs about marine conservation
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Thank You Message */}
      <Card className="bg-gradient-wave shadow-marine">
        <CardContent className="text-center py-8">
          <div className="text-4xl mb-4">🙏</div>
          <h3 className="text-xl font-semibold text-ocean-dark mb-2">
            Thank You for Your Support!
          </h3>
          <p className="text-muted-foreground">
            Every donation, no matter the size, makes a difference in protecting our precious marine ecosystems.
            Together, we can ensure that future generations will be able to explore and appreciate the wonders of our oceans.
          </p>
        </CardContent>
      </Card>
    </div>
  );
};