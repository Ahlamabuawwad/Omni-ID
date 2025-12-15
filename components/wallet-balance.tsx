import { ArrowUpRight, ArrowDownLeft, Wallet } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"

export function WalletBalance() {
  return (
    <Card className="p-6 mb-6 bg-gradient-to-br from-primary to-primary/80 text-primary-foreground border-0">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Wallet className="h-5 w-5" />
          <span className="text-sm font-medium opacity-90">Pi Network Balance</span>
        </div>
        <span className="text-xs opacity-75">USD</span>
      </div>

      <div className="mb-6">
        <div className="text-4xl font-bold mb-1">1,247.89 π</div>
        <div className="text-sm opacity-75">≈ $3,743.67</div>
      </div>

      <div className="flex gap-3">
        <Button className="flex-1 bg-primary-foreground text-primary hover:bg-primary-foreground/90">
          <ArrowUpRight className="h-4 w-4 mr-2" />
          Send
        </Button>
        <Button className="flex-1 bg-primary-foreground text-primary hover:bg-primary-foreground/90">
          <ArrowDownLeft className="h-4 w-4 mr-2" />
          Receive
        </Button>
      </div>
    </Card>
  )
}
