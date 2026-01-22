import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { getLoginUrl } from "@/const";
import { MapPin, Zap, Users, Sparkles, ArrowRight } from "lucide-react";
import { useLocation } from "wouter";

export default function Home() {
  const { isAuthenticated, loading } = useAuth();
  const [, navigate] = useLocation();

  if (loading) {
    return null;
  }

  if (isAuthenticated) {
    navigate("/dashboard");
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center text-white font-bold">
              π
            </div>
            <h1 className="text-2xl font-bold text-slate-900">Pi-Travel</h1>
          </div>
          <Button onClick={() => window.location.href = getLoginUrl()}>
            Sign In
          </Button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20 md:py-32">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-5xl md:text-6xl font-bold text-slate-900 mb-6 leading-tight">
            Turn Travel Dreams into <span className="bg-gradient-to-r from-blue-600 to-blue-400 bg-clip-text text-transparent">Perfect Plans</span>
          </h2>
          <p className="text-xl text-slate-600 mb-8 leading-relaxed">
            Transform scattered travel inspiration into organized, collaborative itineraries. 
            Copy travel guides, plan routes intelligently, and explore with friends—all in one place.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" onClick={() => window.location.href = getLoginUrl()} className="gap-2">
              Get Started <ArrowRight className="w-5 h-5" />
            </Button>
            <Button size="lg" variant="outline">
              Learn More
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-4 py-20">
        <h3 className="text-3xl font-bold text-slate-900 text-center mb-12">Powerful Features</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              icon: <Zap className="w-6 h-6" />,
              title: "One-Click Parsing",
              description: "Copy travel guides from anywhere and instantly convert them into itineraries"
            },
            {
              icon: <MapPin className="w-6 h-6" />,
              title: "Smart Route Planning",
              description: "Automatically optimize your route with weather, transport times, and suggestions"
            },
            {
              icon: <Users className="w-6 h-6" />,
              title: "Real-time Collaboration",
              description: "Plan trips together with friends in real-time without the chaos"
            },
            {
              icon: <Sparkles className="w-6 h-6" />,
              title: "AI Recommendations",
              description: "Discover hidden gems and local favorites near your planned activities"
            }
          ].map((feature, idx) => (
            <div key={idx} className="bg-white rounded-lg p-6 border border-slate-200 hover:border-blue-300 hover:shadow-lg transition-all">
              <div className="text-blue-600 mb-4">{feature.icon}</div>
              <h4 className="font-semibold text-slate-900 mb-2">{feature.title}</h4>
              <p className="text-slate-600 text-sm">{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section className="container mx-auto px-4 py-20 bg-white rounded-2xl">
        <h3 className="text-3xl font-bold text-slate-900 text-center mb-12">How It Works</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              step: "1",
              title: "Collect",
              description: "Paste travel guides, links, or screenshots from anywhere"
            },
            {
              step: "2",
              title: "Plan",
              description: "AI automatically extracts destinations and creates optimized routes"
            },
            {
              step: "3",
              title: "Collaborate",
              description: "Invite friends to edit together and explore with confidence"
            }
          ].map((item, idx) => (
            <div key={idx} className="text-center">
              <div className="w-12 h-12 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold text-lg mx-auto mb-4">
                {item.step}
              </div>
              <h4 className="font-semibold text-slate-900 mb-2">{item.title}</h4>
              <p className="text-slate-600">{item.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4 py-20 text-center">
        <h3 className="text-3xl font-bold text-slate-900 mb-6">Ready to Plan Your Next Adventure?</h3>
        <p className="text-xl text-slate-600 mb-8">Join travelers who are already planning smarter trips</p>
        <Button size="lg" onClick={() => window.location.href = getLoginUrl()} className="gap-2">
          Start Planning Now <ArrowRight className="w-5 h-5" />
        </Button>
      </section>

      {/* Footer */}
      <footer className="border-t bg-slate-50 py-8">
        <div className="container mx-auto px-4 text-center text-slate-600">
          <p>&copy; 2026 Pi-Travel. Transform your travel planning experience.</p>
        </div>
      </footer>
    </div>
  );
}
