import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { 
  TrendingUp, 
  DollarSign, 
  Shield, 
  FileText, 
  Scale, 
  CheckCircle2, 
  ArrowRight,
  Menu,
  X,
  Zap,
  Lock,
  Briefcase,
  Loader2,
  LogOut,
  LayoutDashboard
} from "lucide-react"
import { useState } from "react"
import { cn } from "@/lib/utils"
import { DemoModal } from "@/components/demo-modal"
import { ChatWidget } from "@/components/chat-widget"
import { AuthModal } from "@/components/auth/auth-modal"
import { useMutation, useAction } from "convex/react"
import { useAuthActions } from "@convex-dev/auth/react"
import { useConvexAuth } from "convex/react"
import { api } from "@convex/api"
import { toast } from "sonner"
import { getGuestId } from "@/lib/guest"
import { useNavigate } from "react-router"

export function HomePage() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isDemoModalOpen, setIsDemoModalOpen] = useState(false)
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false)
  const [authFlow, setAuthFlow] = useState<"signIn" | "signUp">("signIn")
  const [subscribeEmail, setSubscribeEmail] = useState("")
  const [isSubscribing, setIsSubscribing] = useState(false)

  const { isAuthenticated, isLoading: isAuthLoading } = useConvexAuth()
  const { signOut } = useAuthActions()
  const navigate = useNavigate()
  const subscribe = useMutation(api.marketing.subscribe)
  const guestCheckout = useAction(api.pay.guestCheckout)
  const createCheckout = useAction(api.pay.createCheckout)
  const listProducts = useAction(api.pay.listProducts)

  const openAuthModal = (flow: "signIn" | "signUp") => {
    setAuthFlow(flow)
    setIsAuthModalOpen(true)
  }

  const handleSignOut = async () => {
    await signOut()
    toast.success("Signed out successfully")
  }

  const handlePricingClick = async (tier: string) => {
    try {
      // Fetch products to get real priceIds
      const { data: products, error } = await listProducts({})
      
      if (error || !products || products.length === 0) {
        toast.info("Please configure products in the Payments tab to enable checkout")
        return
      }

      // Find a matching product by name/slug or use the first one
      const product = products.find((p: { product: { slug?: string; name?: string } }) => 
        p.product.slug?.toLowerCase().includes(tier.toLowerCase()) ||
        p.product.name?.toLowerCase().includes(tier.toLowerCase())
      ) || products[0]

      const price = product?.prices?.[0]
      if (!price) {
        toast.info("No prices configured for this product")
        return
      }

      const successUrl = window.location.origin + "/success"

      if (isAuthenticated) {
        // Authenticated checkout
        const { data, error: checkoutError } = await createCheckout({
          productSlug: product.product.slug,
          priceId: price.id,
          successUrl,
        })

        if (checkoutError) {
          toast.error(checkoutError.message)
          return
        }

        if (data?.purchaseUrl) {
          window.open(data.purchaseUrl, "_blank", "noopener,noreferrer")
        }
      } else {
        // Guest checkout
        const { data, error: checkoutError } = await guestCheckout({
          productSlug: product.product.slug,
          priceId: price.id,
          customerId: getGuestId(),
          customerName: "Guest",
          successUrl,
        })

        if (checkoutError) {
          toast.error(checkoutError.message)
          return
        }

        if (data?.purchaseUrl) {
          window.open(data.purchaseUrl, "_blank", "noopener,noreferrer")
        }
      }
    } catch {
      toast.info("Please configure products in the Payments tab to enable checkout")
    }
  }

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!subscribeEmail) return

    setIsSubscribing(true)
    try {
      await subscribe({ email: subscribeEmail })
      toast.success("Thanks for subscribing! Check your inbox soon.")
      setSubscribeEmail("")
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to subscribe")
    } finally {
      setIsSubscribing(false)
    }
  }

  return (

    <div className="min-h-screen bg-background font-sans antialiased">
      {/* Navigation */}
      <nav className="fixed top-0 z-50 w-full border-b bg-background/80 backdrop-blur-md">
        <div className="container mx-auto flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Zap className="h-5 w-5 fill-current" />
            </div>
            <span className="text-xl font-bold tracking-tight">Surge</span>
          </div>
          
          {/* Desktop Nav */}
          <div className="hidden md:flex md:items-center md:gap-8">
            <a href="#problem" className="text-sm font-medium text-muted-foreground transition-colors hover:text-primary">Problem</a>
            <a href="#features" className="text-sm font-medium text-muted-foreground transition-colors hover:text-primary">Features</a>
            <a href="#how-it-works" className="text-sm font-medium text-muted-foreground transition-colors hover:text-primary">How It Works</a>
            <a href="#pricing" className="text-sm font-medium text-muted-foreground transition-colors hover:text-primary">Pricing</a>
            {isAuthLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : isAuthenticated ? (
              <div className="flex items-center gap-4">
                <Button variant="ghost" className="text-sm font-medium gap-2" onClick={() => navigate("/dashboard")}>
                  <LayoutDashboard className="h-4 w-4" /> Dashboard
                </Button>
                <Button variant="outline" size="sm" className="text-sm font-medium gap-2" onClick={handleSignOut}>
                  <LogOut className="h-4 w-4" /> Sign Out
                </Button>
              </div>
            ) : (
              <>
                <Button variant="ghost" className="text-sm font-medium" onClick={() => openAuthModal("signIn")}>Log In</Button>
                <Button size="sm" className="bg-primary" onClick={() => openAuthModal("signUp")}>Get Started</Button>
              </>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button className="md:hidden" onClick={() => setIsMenuOpen(!isMenuOpen)}>
            {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Mobile Nav */}
        {isMenuOpen && (
          <div className="border-b bg-background p-4 md:hidden">
            <div className="flex flex-col gap-4">
              <a href="#problem" onClick={() => setIsMenuOpen(false)} className="text-sm font-medium">Problem</a>
              <a href="#features" onClick={() => setIsMenuOpen(false)} className="text-sm font-medium">Features</a>
              <a href="#how-it-works" onClick={() => setIsMenuOpen(false)} className="text-sm font-medium">How It Works</a>
              <a href="#pricing" onClick={() => setIsMenuOpen(false)} className="text-sm font-medium">Pricing</a>
              <hr />
              {isAuthenticated ? (
                <div className="flex flex-col gap-2">
                  <Button variant="outline" className="w-full gap-2 justify-start" onClick={() => { navigate("/dashboard"); setIsMenuOpen(false); }}>
                    <LayoutDashboard className="h-4 w-4" /> Dashboard
                  </Button>
                  <Button variant="ghost" className="w-full gap-2 justify-start text-destructive" onClick={() => { handleSignOut(); setIsMenuOpen(false); }}>
                    <LogOut className="h-4 w-4" /> Sign Out
                  </Button>
                </div>
              ) : (
                <>
                  <Button variant="outline" className="w-full" onClick={() => { openAuthModal("signIn"); setIsMenuOpen(false); }}>Log In</Button>
                  <Button className="w-full" onClick={() => { openAuthModal("signUp"); setIsMenuOpen(false); }}>Get Started</Button>
                </>
              )}
            </div>
          </div>
        )}
      </nav>

      <main>
        {/* Hero Section */}
        <section className="relative overflow-hidden pt-32 pb-20 lg:pt-48 lg:pb-32">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
              <div className="flex flex-col items-start gap-6 text-left">
                <Badge variant="outline" className="border-accent text-accent-foreground px-3 py-1">
                  New: AI-Powered Dispute Resolution
                </Badge>
                <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
                  Protect Your Gig Workforce with <span className="text-primary">AI-Powered Advocacy</span>
                </h1>
                <p className="max-w-[600px] text-lg text-muted-foreground sm:text-xl">
                  Automatically audit earnings, log safety incidents, and resolve disputes. Surge is the first dashboard built for businesses to advocate for their invisible workforce.
                </p>
                <div className="flex flex-wrap gap-4">
                  <Button 
                    size="lg" 
                    className="h-12 px-8 text-base"
                    onClick={() => setIsDemoModalOpen(true)}
                  >
                    Request Demo
                  </Button>
                  <Button size="lg" variant="outline" className="h-12 px-8 text-base">
                    See How It Works <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <div className="flex -space-x-2">
                    {[1, 2, 3, 4].map((i) => (
                      <div key={i} className="h-8 w-8 rounded-full border-2 border-background bg-muted overflow-hidden">
                        <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${i+10}`} alt="avatar" />
                      </div>
                    ))}
                  </div>
                  <p>Trusted by 500+ fleet managers worldwide</p>
                </div>
              </div>

              {/* Hero Visual - Mockup Card */}
              <div className="relative">
                <div className="absolute -inset-4 rounded-xl bg-gradient-to-tr from-primary/20 to-accent/20 blur-2xl" />
                <Card className="relative border-2 shadow-2xl overflow-hidden">
                  <CardHeader className="border-b bg-muted/30">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-sm font-medium">Earnings Audit Summary</CardTitle>
                      <Badge className="bg-emerald-500/10 text-emerald-600 border-emerald-500/20">Live Sync</Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="grid gap-6 p-6">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Total Audited</p>
                        <p className="text-3xl font-bold text-primary">$142,580</p>
                      </div>
                      <div className="space-y-1 text-right">
                        <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Discrepancies</p>
                        <p className="text-3xl font-bold text-destructive">$8,420</p>
                      </div>
                    </div>
                    <div className="space-y-3">
                      {[
                        { label: "Uber Earnings", status: "Verified", amount: "$42,100", color: "text-emerald-600" },
                        { label: "DoorDash Tips", status: "Discrepancy", amount: "-$1,240", color: "text-destructive" },
                        { label: "Upwork Milestones", status: "Verified", amount: "$89,240", color: "text-emerald-600" },
                      ].map((item, i) => (
                        <div key={i} className="flex items-center justify-between rounded-lg border bg-card p-3 text-sm shadow-sm">
                          <span className="font-medium">{item.label}</span>
                          <div className="flex items-center gap-3">
                            <span className={cn("text-xs font-semibold px-2 py-0.5 rounded-full bg-muted", item.color)}>{item.status}</span>
                            <span className="font-mono font-bold">{item.amount}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                    <Button variant="outline" size="sm" className="w-full font-semibold">
                      <FileText className="mr-2 h-4 w-4" /> Download Full Audit Report
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </section>

        {/* Problem Statement Section */}
        <section id="problem" className="bg-slate-950 py-24 text-white">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="mb-16 text-center">
              <h2 className="mb-4 text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">The Invisible Workforce Crisis</h2>
              <p className="mx-auto max-w-2xl text-slate-400 text-lg">
                Gig workers are the backbone of the modern economy, yet they face unprecedented challenges that often go undocumented and unaddressed.
              </p>
            </div>
            <div className="grid gap-8 md:grid-cols-3">
              {[
                { stat: "$9.2B", desc: "Estimated wage theft in the gig economy annually", icon: DollarSign },
                { stat: "58%", desc: "Workers report facing unfair account deactivations", icon: Shield },
                { stat: "73%", desc: "Lack sufficient documentation for dispute resolution", icon: FileText },
              ].map((item, i) => (
                <div key={i} className="group rounded-2xl border border-slate-800 bg-slate-900/50 p-8 text-center transition-all hover:border-primary/50 hover:bg-slate-900">
                  <div className="mb-6 mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary group-hover:scale-110 transition-transform">
                    <item.icon className="h-7 w-7" />
                  </div>
                  <div className="mb-4 text-5xl font-bold text-white">{item.stat}</div>
                  <p className="text-slate-400 text-lg">{item.desc}</p>
                </div>
              ))}
            </div>
            <div className="mt-20 text-center">
              <p className="mx-auto max-w-3xl text-xl text-slate-300 leading-relaxed italic">
                "The gig economy shouldn't be a race to the bottom. Surge provides the infrastructure to ensure every hour worked is an hour paid, and every incident is documented."
              </p>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="py-24 bg-background">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="mb-16 text-center">
              <Badge className="mb-4 bg-primary/10 text-primary hover:bg-primary/20 border-none px-4 py-1">Features</Badge>
              <h2 className="mb-4 text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">Comprehensive Protection Tools</h2>
              <p className="mx-auto max-w-2xl text-muted-foreground text-lg">
                Everything you need to manage and protect your distributed workforce in one centralized platform.
              </p>
            </div>
            <div className="grid gap-8 md:grid-cols-3">
              <Card className="border-2 transition-all hover:border-primary hover:shadow-xl group">
                <CardHeader>
                  <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                    <TrendingUp className="h-7 w-7" />
                  </div>
                  <CardTitle className="text-2xl">AI Earnings Auditor</CardTitle>
                  <CardDescription className="text-base">
                    Audits earnings against promised rates across Uber, DoorDash, Upwork, and more.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3 text-muted-foreground">
                    <li className="flex items-center gap-3"><CheckCircle2 className="h-5 w-5 text-accent" /> Automatic discrepancy detection</li>
                    <li className="flex items-center gap-3"><CheckCircle2 className="h-5 w-5 text-accent" /> Cross-platform rate verification</li>
                    <li className="flex items-center gap-3"><CheckCircle2 className="h-5 w-5 text-accent" /> Historical earnings tracking</li>
                  </ul>
                </CardContent>
              </Card>

              <Card className="border-2 transition-all hover:border-primary hover:shadow-xl group">
                <CardHeader>
                  <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                    <Shield className="h-7 w-7" />
                  </div>
                  <CardTitle className="text-2xl">Incident Ledger</CardTitle>
                  <CardDescription className="text-base">
                    Auto-logs GPS, communications, and timestamps to create a verifiable evidence trail.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3 text-muted-foreground">
                    <li className="flex items-center gap-3"><CheckCircle2 className="h-5 w-5 text-accent" /> Real-time GPS verification</li>
                    <li className="flex items-center gap-3"><CheckCircle2 className="h-5 w-5 text-accent" /> Secure communication logs</li>
                    <li className="flex items-center gap-3"><CheckCircle2 className="h-5 w-5 text-accent" /> Insurance-ready claim reports</li>
                  </ul>
                </CardContent>
              </Card>

              <Card className="border-2 transition-all hover:border-primary hover:shadow-xl group">
                <CardHeader>
                  <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                    <Scale className="h-7 w-7" />
                  </div>
                  <CardTitle className="text-2xl">Dispute Resolution Hub</CardTitle>
                  <CardDescription className="text-base">
                    Streamline the resolution process with AI-generated dispute letters and tracking.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3 text-muted-foreground">
                    <li className="flex items-center gap-3"><CheckCircle2 className="h-5 w-5 text-accent" /> AI-powered letter generation</li>
                    <li className="flex items-center gap-3"><CheckCircle2 className="h-5 w-5 text-accent" /> Multi-platform status tracking</li>
                    <li className="flex items-center gap-3"><CheckCircle2 className="h-5 w-5 text-accent" /> Legal-ready documentation</li>
                  </ul>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* How It Works Section */}
        <section id="how-it-works" className="bg-slate-50 py-24">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="mb-20 text-center">
              <h2 className="mb-4 text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">Simple Integration, Powerful Protection</h2>
              <p className="mx-auto max-w-2xl text-muted-foreground text-lg">
                Get up and running in minutes with our seamless 4-step integration process.
              </p>
            </div>
            <div className="relative">
              {/* Desktop Line */}
              <div className="absolute top-12 hidden h-1 w-full bg-primary/10 lg:block" />
              
              <div className="grid gap-12 lg:grid-cols-4 lg:gap-8">
                {[
                  { step: "1", title: "Connect Accounts", desc: "Securely link worker platform accounts via API integrations.", icon: Briefcase },
                  { step: "2", title: "AI Monitoring", desc: "Our AI monitors earnings and incidents in real-time.", icon: Zap },
                  { step: "3", title: "Documentation", desc: "Automatic documentation & alerts for any discrepancy.", icon: Lock },
                  { step: "4", title: "One-Click Filing", desc: "File disputes instantly with pre-filled AI evidence.", icon: Scale },
                ].map((item, i) => (
                  <div key={i} className="relative flex flex-col items-center text-center group">
                    <div className="z-10 mb-8 flex h-24 w-24 items-center justify-center rounded-3xl border-8 border-background bg-primary text-primary-foreground shadow-xl group-hover:scale-110 transition-transform">
                      <item.icon className="h-10 w-10" />
                      <div className="absolute -top-2 -right-2 flex h-8 w-8 items-center justify-center rounded-full bg-accent text-white text-sm font-bold shadow-md">
                        {item.step}
                      </div>
                    </div>
                    <h3 className="mb-3 text-2xl font-bold">{item.title}</h3>
                    <p className="text-muted-foreground leading-relaxed">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Platform Integrations */}
        <section className="py-20 border-y bg-white">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <p className="mb-12 text-center text-sm font-bold uppercase tracking-[0.2em] text-muted-foreground">
              Direct API Integrations With
            </p>
            <div className="flex flex-wrap justify-center gap-8 md:gap-16 lg:gap-24 opacity-60">
              {["Uber", "DoorDash", "Instacart", "Upwork", "Fiverr", "TaskRabbit"].map((platform) => (
                <div key={platform} className="flex items-center gap-3 grayscale hover:grayscale-0 transition-all cursor-default group">
                  <div className="h-10 w-10 rounded-xl bg-slate-100 group-hover:bg-primary/10 flex items-center justify-center transition-colors">
                    <Zap className="h-5 w-5 text-slate-400 group-hover:text-primary" />
                  </div>
                  <span className="text-2xl font-black text-slate-400 group-hover:text-primary transition-colors tracking-tight">{platform}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Testimonial Section */}
        <section className="py-24 bg-slate-900 text-white overflow-hidden relative">
          <div className="absolute top-0 right-0 w-1/3 h-full bg-primary/10 blur-[120px] rounded-full" />
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="mx-auto max-w-4xl text-center">
              <div className="mb-10 flex justify-center">
                <div className="flex gap-1.5">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Zap key={i} className="h-6 w-6 fill-accent text-accent" />
                  ))}
                </div>
              </div>
              <blockquote className="mb-12 text-2xl font-medium leading-[1.6] sm:text-4xl italic text-slate-100">
                "Surge has completely transformed how we manage our contractor fleet. We've recovered over $50,000 in missing earnings for our workers this year alone. It's not just a tool; it's a commitment to our workforce's dignity and success."
              </blockquote>
              <div className="flex flex-col items-center">
                <div className="mb-4 h-20 w-20 rounded-full border-4 border-slate-800 bg-slate-800 overflow-hidden shadow-2xl">
                   <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah" alt="Sarah Jenkins" />
                </div>
                <div className="text-xl font-bold text-white">Sarah Jenkins</div>
                <div className="text-accent font-medium">Director of Fleet Operations, Global Logistics Co.</div>
              </div>
            </div>
          </div>
        </section>

        {/* Pricing Section */}
        <section id="pricing" className="bg-background py-24">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="mb-20 text-center">
              <Badge className="mb-4 bg-primary/10 text-primary hover:bg-primary/20 border-none px-4 py-1">Pricing</Badge>
              <h2 className="mb-4 text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">Simple, Transparent Pricing</h2>
              <p className="mx-auto max-w-2xl text-muted-foreground text-lg">
                Choose the plan that fits your workforce size and protection needs.
              </p>
            </div>
            <div className="grid gap-8 lg:grid-cols-3 lg:gap-12">
              {/* Starter */}
              <Card className="flex flex-col border-2 transition-all hover:shadow-lg">
                <CardHeader className="pb-8">
                  <CardTitle className="text-2xl">Starter</CardTitle>
                  <CardDescription className="text-base">Perfect for small teams and startups.</CardDescription>
                  <div className="mt-6 flex items-baseline gap-1">
                    <span className="text-5xl font-bold tracking-tight">$99</span>
                    <span className="text-muted-foreground font-medium">/mo</span>
                  </div>
                </CardHeader>
                <CardContent className="flex-1 pb-8">
                  <ul className="space-y-4 text-base">
                    <li className="flex items-center gap-3 text-muted-foreground"><CheckCircle2 className="h-5 w-5 text-accent" /> Up to 50 workers</li>
                    <li className="flex items-center gap-3 text-muted-foreground"><CheckCircle2 className="h-5 w-5 text-accent" /> Basic earnings auditing</li>
                    <li className="flex items-center gap-3 text-muted-foreground"><CheckCircle2 className="h-5 w-5 text-accent" /> Email support</li>
                    <li className="flex items-center gap-3 text-muted-foreground"><CheckCircle2 className="h-5 w-5 text-accent" /> Standard reports</li>
                  </ul>
                </CardContent>
                <div className="p-8 pt-0">
                  <Button 
                    variant="outline" 
                    size="lg" 
                    className="w-full h-12 text-base font-bold"
                    onClick={() => handlePricingClick("starter")}
                  >
                    Choose Starter
                  </Button>
                </div>
              </Card>

              {/* Professional */}
              <Card className="relative flex flex-col border-primary border-4 shadow-2xl lg:scale-110 z-10 bg-white">
                <div className="absolute -top-5 left-1/2 -translate-x-1/2 rounded-full bg-primary px-6 py-1.5 text-xs font-black uppercase tracking-widest text-primary-foreground shadow-lg">
                  Most Popular
                </div>
                <CardHeader className="pb-8">
                  <CardTitle className="text-2xl">Professional</CardTitle>
                  <CardDescription className="text-base">Scale your protection with advanced tools.</CardDescription>
                  <div className="mt-6 flex items-baseline gap-1">
                    <span className="text-5xl font-bold tracking-tight text-primary">$299</span>
                    <span className="text-muted-foreground font-medium">/mo</span>
                  </div>
                </CardHeader>
                <CardContent className="flex-1 pb-8">
                  <ul className="space-y-4 text-base">
                    <li className="flex items-center gap-3 text-slate-700 font-medium"><CheckCircle2 className="h-5 w-5 text-accent" /> Up to 250 workers</li>
                    <li className="flex items-center gap-3 text-slate-700 font-medium"><CheckCircle2 className="h-5 w-5 text-accent" /> Full incident ledger</li>
                    <li className="flex items-center gap-3 text-slate-700 font-medium"><CheckCircle2 className="h-5 w-5 text-accent" /> Priority 24/7 support</li>
                    <li className="flex items-center gap-3 text-slate-700 font-medium"><CheckCircle2 className="h-5 w-5 text-accent" /> Dispute Hub access</li>
                    <li className="flex items-center gap-3 text-slate-700 font-medium"><CheckCircle2 className="h-5 w-5 text-accent" /> Advanced analytics</li>
                  </ul>
                </CardContent>
                <div className="p-8 pt-0">
                  <Button 
                    size="lg" 
                    className="w-full h-14 text-lg font-black bg-primary hover:bg-primary/90 shadow-xl"
                    onClick={() => handlePricingClick("professional")}
                  >
                    Choose Professional
                  </Button>
                </div>
              </Card>

              {/* Enterprise */}
              <Card className="flex flex-col border-2 transition-all hover:shadow-lg">
                <CardHeader className="pb-8">
                  <CardTitle className="text-2xl">Enterprise</CardTitle>
                  <CardDescription className="text-base">Custom solutions for large organizations.</CardDescription>
                  <div className="mt-6 flex items-baseline gap-1">
                    <span className="text-5xl font-bold tracking-tight">Custom</span>
                  </div>
                </CardHeader>
                <CardContent className="flex-1 pb-8">
                  <ul className="space-y-4 text-base">
                    <li className="flex items-center gap-3 text-muted-foreground"><CheckCircle2 className="h-5 w-5 text-accent" /> Unlimited workers</li>
                    <li className="flex items-center gap-3 text-muted-foreground"><CheckCircle2 className="h-5 w-5 text-accent" /> Full API access</li>
                    <li className="flex items-center gap-3 text-muted-foreground"><CheckCircle2 className="h-5 w-5 text-accent" /> Dedicated account manager</li>
                    <li className="flex items-center gap-3 text-muted-foreground"><CheckCircle2 className="h-5 w-5 text-accent" /> Custom integrations</li>
                    <li className="flex items-center gap-3 text-muted-foreground"><CheckCircle2 className="h-5 w-5 text-accent" /> Legal consultation</li>
                  </ul>
                </CardContent>
                <div className="p-8 pt-0">
                  <Button 
                    variant="outline" 
                    size="lg" 
                    className="w-full h-12 text-base font-bold"
                    onClick={() => setIsDemoModalOpen(true)}
                  >
                    Contact Sales
                  </Button>
                </div>
              </Card>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-24 bg-background">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="relative overflow-hidden rounded-[2.5rem] bg-slate-950 px-8 py-16 text-center text-white shadow-2xl sm:px-16 sm:py-24">
              <div className="relative z-10 mx-auto max-w-3xl">
                <h2 className="mb-8 text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
                  Ready to protect your workforce?
                </h2>
                <p className="mb-12 text-xl text-slate-400 leading-relaxed">
                  Join hundreds of forward-thinking businesses that use Surge to ensure fairness, safety, and transparency for their gig workers.
                </p>
                <form onSubmit={handleSubscribe} className="mx-auto flex max-w-lg flex-col gap-4 sm:flex-row">
                  <Input 
                    placeholder="Enter your work email" 
                    className="h-14 bg-slate-900 border-slate-800 text-white placeholder:text-slate-500 text-lg px-6"
                    value={subscribeEmail}
                    onChange={(e) => setSubscribeEmail(e.target.value)}
                    type="email"
                    required
                    disabled={isSubscribing}
                  />
                  <Button 
                    size="lg" 
                    className="h-14 px-10 text-lg font-black bg-primary hover:bg-primary/90"
                    disabled={isSubscribing}
                  >
                    {isSubscribing ? <Loader2 className="animate-spin h-5 w-5" /> : "Get Started"}
                  </Button>
                </form>
                <p className="mt-8 text-sm text-slate-500 font-medium">
                  No credit card required. 14-day free trial. Cancel anytime.
                </p>
              </div>
              {/* Decorative elements */}
              <div className="absolute -right-40 -top-40 h-[500px] w-[500px] rounded-full bg-primary/20 blur-[120px]" />
              <div className="absolute -left-40 -bottom-40 h-[500px] w-[500px] rounded-full bg-accent/10 blur-[120px]" />
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t bg-slate-50 py-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid gap-16 md:grid-cols-2 lg:grid-cols-4">
            <div className="flex flex-col gap-6">
              <div className="flex items-center gap-2">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-lg shadow-primary/20">
                  <Zap className="h-6 w-6 fill-current" />
                </div>
                <span className="text-2xl font-black tracking-tight text-slate-900">Surge</span>
              </div>
              <p className="text-lg text-muted-foreground leading-relaxed">
                Empowering the invisible workforce with AI-powered advocacy and enterprise-grade protection tools.
              </p>
            </div>
            <div>
              <h4 className="mb-6 text-sm font-black uppercase tracking-[0.2em] text-slate-900">Product</h4>
              <ul className="space-y-4 text-base text-muted-foreground">
                <li><a href="#features" className="hover:text-primary transition-colors">Features</a></li>
                <li><a href="#" className="hover:text-primary transition-colors">Integrations</a></li>
                <li><a href="#pricing" className="hover:text-primary transition-colors">Pricing</a></li>
                <li><a href="#" className="hover:text-primary transition-colors">Changelog</a></li>
              </ul>
            </div>
            <div>
              <h4 className="mb-6 text-sm font-black uppercase tracking-[0.2em] text-slate-900">Company</h4>
              <ul className="space-y-4 text-base text-muted-foreground">
                <li><a href="#" className="hover:text-primary transition-colors">About Us</a></li>
                <li><a href="#" className="hover:text-primary transition-colors">Careers</a></li>
                <li><a href="#" className="hover:text-primary transition-colors">Contact</a></li>
                <li><a href="#" className="hover:text-primary transition-colors">Privacy Policy</a></li>
              </ul>
            </div>
            <div>
              <h4 className="mb-6 text-sm font-black uppercase tracking-[0.2em] text-slate-900">Newsletter</h4>
              <p className="mb-6 text-sm text-muted-foreground">Get the latest gig economy insights delivered to your inbox.</p>
              <div className="flex gap-2">
                <Input placeholder="Email" className="bg-white" />
                <Button size="icon" className="shrink-0"><ArrowRight className="h-4 w-4" /></Button>
              </div>
            </div>
          </div>
          <div className="mt-20 border-t border-slate-200 pt-10 flex flex-col md:flex-row justify-between items-center gap-6 text-sm text-muted-foreground font-medium">
            <p>© 2024 Surge Advocacy Inc. Built for the future of work.</p>
            <div className="flex gap-8">
              <a href="#" className="hover:text-primary transition-colors">Twitter</a>
              <a href="#" className="hover:text-primary transition-colors">LinkedIn</a>
              <a href="#" className="hover:text-primary transition-colors">Terms of Service</a>
            </div>
          </div>
        </div>
      </footer>
      <DemoModal open={isDemoModalOpen} onOpenChange={setIsDemoModalOpen} />
      <AuthModal open={isAuthModalOpen} onOpenChange={setIsAuthModalOpen} defaultFlow={authFlow} />
      <ChatWidget />
    </div>
  )
}
