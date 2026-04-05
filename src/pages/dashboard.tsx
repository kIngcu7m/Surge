import { useConvexAuth } from "convex/react"
import { useNavigate } from "react-router"
import { useEffect } from "react"
import { 
  LayoutDashboard, 
  Users, 
  FileCheck, 
  Scale, 
  Settings, 
  Plus, 
  DollarSign, 
  AlertCircle, 
  CheckCircle2,
  LogOut,
  Zap
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { toast } from "sonner"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { useAuthActions } from "@convex-dev/auth/react"

const MOCK_AUDITS = [
  { id: 1, worker: "John Doe", platform: "Uber", expected: 450.00, actual: 450.00, status: "Match" },
  { id: 2, worker: "Jane Smith", platform: "DoorDash", expected: 320.50, actual: 280.00, status: "Discrepancy" },
  { id: 3, worker: "Mike Johnson", platform: "Uber", expected: 510.25, actual: 510.25, status: "Match" },
  { id: 4, worker: "Sarah Williams", platform: "DoorDash", expected: 150.00, actual: 120.00, status: "Disputed" },
  { id: 5, worker: "Robert Brown", platform: "Uber", expected: 600.00, actual: 600.00, status: "Match" },
]

export default function DashboardPage() {
  const { isAuthenticated, isLoading } = useConvexAuth()
  const { signOut } = useAuthActions()
  const navigate = useNavigate()

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      // We could redirect here, but let's show an access denied state instead
      // or just keep it simple as requested.
    }
  }, [isAuthenticated, isLoading, navigate])

  const handleRunAudit = () => {
    toast.success("Audit initiated", {
      description: "We're cross-referencing earnings across all platforms."
    })
  }

  const handleSignOut = async () => {
    await signOut()
    navigate("/")
    toast.success("Signed out successfully")
  }

  if (isLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <Zap className="h-8 w-8 animate-pulse text-primary" />
      </div>
    )
  }

  if (!isAuthenticated) {
    return (
      <div className="flex h-screen flex-col items-center justify-center gap-4">
        <h1 className="text-2xl font-bold">Access Denied</h1>
        <p className="text-muted-foreground">Please log in to view the dashboard.</p>
        <Button onClick={() => navigate("/")}>Go to Home</Button>
      </div>
    )
  }

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-slate-50/50 dark:bg-slate-950">
        <Sidebar className="border-r">
          <SidebarHeader className="h-16 flex items-center px-6">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <Zap className="h-5 w-5 fill-current" />
              </div>
              <span className="text-xl font-bold tracking-tight">Surge</span>
            </div>
          </SidebarHeader>
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel>Fleet Management</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton isActive tooltip="Dashboard">
                      <LayoutDashboard className="h-4 w-4" />
                      <span>Dashboard</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton tooltip="Workers">
                      <Users className="h-4 w-4" />
                      <span>Workers</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton tooltip="Audits">
                      <FileCheck className="h-4 w-4" />
                      <span>Audits</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton tooltip="Disputes">
                      <Scale className="h-4 w-4" />
                      <span>Disputes</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
            <SidebarGroup>
              <SidebarGroupLabel>System</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton tooltip="Settings">
                      <Settings className="h-4 w-4" />
                      <span>Settings</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
          <SidebarFooter className="p-4 border-t">
            <Button variant="ghost" className="w-full justify-start gap-2 text-destructive hover:text-destructive hover:bg-destructive/10" onClick={handleSignOut}>
              <LogOut className="h-4 w-4" />
              <span>Sign Out</span>
            </Button>
          </SidebarFooter>
        </Sidebar>

        <SidebarInset className="flex flex-col">
          <header className="flex h-16 shrink-0 items-center justify-between border-b px-6 bg-background">
            <div className="flex items-center gap-4">
              <SidebarTrigger className="-ml-1" />
              <h1 className="text-lg font-semibold">Dashboard</h1>
            </div>
            <div className="flex items-center gap-4">
              <Button size="sm" onClick={handleRunAudit} className="bg-primary hover:bg-primary/90">
                <Plus className="mr-2 h-4 w-4" /> Run Manual Audit
              </Button>
            </div>
          </header>

          <main className="flex-1 space-y-6 p-6 lg:p-10">
            <div className="flex flex-col gap-2">
              <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">Welcome back.</h2>
              <p className="text-muted-foreground">Here's your fleet's status and recent audit activity.</p>
            </div>

            {/* Stats Cards */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <Card className="border-none shadow-sm bg-white dark:bg-slate-900">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Workers</CardTitle>
                  <Users className="h-4 w-4 text-primary" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">1,284</div>
                  <p className="text-xs text-muted-foreground">+12% from last month</p>
                </CardContent>
              </Card>
              <Card className="border-none shadow-sm bg-white dark:bg-slate-900">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Earnings Audited (YTD)</CardTitle>
                  <DollarSign className="h-4 w-4 text-emerald-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">$2,450,200</div>
                  <p className="text-xs text-muted-foreground">+20.1% from last year</p>
                </CardContent>
              </Card>
              <Card className="border-none shadow-sm bg-white dark:bg-slate-900">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Discrepancies Found</CardTitle>
                  <AlertCircle className="h-4 w-4 text-destructive" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">$124,500</div>
                  <p className="text-xs text-muted-foreground">5.2% of total audited</p>
                </CardContent>
              </Card>
              <Card className="border-none shadow-sm bg-white dark:bg-slate-900">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Disputes Won</CardTitle>
                  <CheckCircle2 className="h-4 w-4 text-accent" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">842</div>
                  <p className="text-xs text-muted-foreground">92% success rate</p>
                </CardContent>
              </Card>
            </div>

            {/* Recent Audits Table */}
            <Card className="border-none shadow-sm bg-white dark:bg-slate-900 overflow-hidden">
              <CardHeader className="border-b bg-slate-50/50 dark:bg-slate-900/50">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Recent Audits</CardTitle>
                    <CardDescription>A detailed list of the latest earnings cross-references.</CardDescription>
                  </div>
                  <Button variant="outline" size="sm">View All</Button>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow className="hover:bg-transparent">
                      <TableHead className="pl-6">Worker Name</TableHead>
                      <TableHead>Platform</TableHead>
                      <TableHead>Expected Payout</TableHead>
                      <TableHead>Actual Payout</TableHead>
                      <TableHead className="pr-6">Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {MOCK_AUDITS.map((audit) => (
                      <TableRow key={audit.id} className="group transition-colors hover:bg-slate-50/50 dark:hover:bg-slate-800/50">
                        <TableCell className="font-medium pl-6">{audit.worker}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className="font-semibold">
                            {audit.platform}
                          </Badge>
                        </TableCell>
                        <TableCell>${audit.expected.toFixed(2)}</TableCell>
                        <TableCell className={audit.actual < audit.expected ? "text-destructive font-bold" : "text-emerald-600 font-bold"}>
                          ${audit.actual.toFixed(2)}
                        </TableCell>
                        <TableCell className="pr-6">
                          <Badge 
                            className={cn(
                              "px-2.5 py-0.5 rounded-full border-none font-bold",
                              audit.status === "Match" && "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
                              audit.status === "Discrepancy" && "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
                              audit.status === "Disputed" && "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400"
                            )}
                          >
                            {audit.status}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  )
}
