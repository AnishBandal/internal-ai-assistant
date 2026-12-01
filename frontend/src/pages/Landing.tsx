import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Link } from "react-router-dom";
import { MessageSquare, FileText, Shield, Zap, Users, Lock } from "lucide-react";

const features = [
  {
    icon: MessageSquare,
    title: "Ask HR Questions Instantly",
    description: "Get immediate answers to your HR and policy questions without waiting for email responses.",
  },
  {
    icon: FileText,
    title: "Trained on Company Documents",
    description: "Our AI learns from your SOPs, HR policies, leave rules, and onboarding guides.",
  },
  {
    icon: Shield,
    title: "Secure & Private",
    description: "Your company data stays private. Enterprise-grade security protects all documents.",
  },
  {
    icon: Zap,
    title: "Lightning Fast Responses",
    description: "No more searching through documents. Get accurate answers in seconds.",
  },
  {
    icon: Users,
    title: "Built for MSMEs",
    description: "Designed specifically for micro, small, and medium enterprises with simple setup.",
  },
  {
    icon: Lock,
    title: "Role-Based Access",
    description: "Admins manage documents while employees focus on getting answers they need.",
  },
];

const Landing = () => {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
              <MessageSquare className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-semibold text-foreground">PolicyPal AI</span>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="ghost" asChild>
              <Link to="/chat">Employee Chat</Link>
            </Button>
            <Button asChild>
              <Link to="/admin/login">Admin Dashboard</Link>
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 md:py-32">
        <div className="container mx-auto px-4 text-center">
          <Badge variant="secondary" className="mb-6">
            AI-Powered HR Assistant for MSMEs
          </Badge>
          <h1 className="text-4xl md:text-6xl font-bold text-foreground mb-6 max-w-4xl mx-auto leading-tight">
            Your Company Knowledge,{" "}
            <span className="text-primary">Instantly Accessible</span>
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground mb-10 max-w-2xl mx-auto">
            Stop wasting time searching through documents. PolicyPal AI answers employee
            questions about HR policies, SOPs, and company guidelines in seconds.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button size="lg" asChild className="min-w-[180px]">
              <Link to="/admin/login">
                <FileText className="mr-2 h-5 w-5" />
                Admin Dashboard
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild className="min-w-[180px]">
              <Link to="/chat">
                <MessageSquare className="mr-2 h-5 w-5" />
                Employee Chat
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-card/50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Everything You Need
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              A complete solution for managing and accessing company knowledge
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <Card key={index} className="border-border hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="w-12 h-12 rounded-lg bg-accent flex items-center justify-center mb-4">
                    <feature.icon className="h-6 w-6 text-accent-foreground" />
                  </div>
                  <h3 className="text-lg font-semibold text-foreground mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-muted-foreground">
                    {feature.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              How It Works
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Get started in three simple steps
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            {[
              {
                step: "1",
                title: "Upload Documents",
                description: "Admins upload HR policies, SOPs, and company guidelines to the system.",
              },
              {
                step: "2",
                title: "AI Learns",
                description: "Our AI processes and understands your company documents automatically.",
              },
              {
                step: "3",
                title: "Ask Questions",
                description: "Employees ask questions and get instant, accurate answers with source references.",
              },
            ].map((item, index) => (
              <div key={index} className="text-center">
                <div className="w-16 h-16 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-2xl font-bold mx-auto mb-4">
                  {item.step}
                </div>
                <h3 className="text-xl font-semibold text-foreground mb-2">
                  {item.title}
                </h3>
                <p className="text-muted-foreground">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-primary">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-primary-foreground mb-4">
            Ready to Get Started?
          </h2>
          <p className="text-lg text-primary-foreground/80 mb-8 max-w-xl mx-auto">
            Choose your role and explore the AI Internal Assistant
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button size="lg" variant="secondary" asChild className="min-w-[180px]">
              <Link to="/admin/login">Admin Dashboard</Link>
            </Button>
            <Button size="lg" variant="outline" asChild className="min-w-[180px] border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10">
              <Link to="/chat">Employee Chat</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 border-t border-border bg-card">
        <div className="container mx-auto px-4 text-center text-muted-foreground">
          <p>© 2026 WorkMate AI. Built for MSMEs.</p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
