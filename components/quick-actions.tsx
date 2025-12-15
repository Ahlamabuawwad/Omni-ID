import { Plus, QrCode, FileText, Key } from "lucide-react"
import { Card } from "@/components/ui/card"

const actions = [
  { icon: Plus, label: "Add Identity", color: "bg-primary text-primary-foreground" },
  { icon: QrCode, label: "Scan QR", color: "bg-secondary text-secondary-foreground" },
  { icon: FileText, label: "Credentials", color: "bg-chart-3 text-primary-foreground" },
  { icon: Key, label: "Keys", color: "bg-chart-4 text-primary-foreground" },
]

export function QuickActions() {
  return (
    <div className="mb-6">
      <h2 className="text-lg font-semibold mb-4">Quick Actions</h2>

      <div className="grid grid-cols-4 gap-3">
        {actions.map((action) => {
          const Icon = action.icon
          return (
            <button key={action.label} className="flex flex-col items-center gap-2 group">
              <Card
                className={`h-14 w-14 flex items-center justify-center ${action.color} group-hover:scale-105 transition-transform`}
              >
                <Icon className="h-6 w-6" />
              </Card>
              <span className="text-xs text-center text-muted-foreground leading-tight">{action.label}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
