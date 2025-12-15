import { ArrowUpRight, ArrowDownLeft, Shield, Key } from "lucide-react"
import { Card } from "@/components/ui/card"

const activities = [
  {
    id: 1,
    type: "payment",
    action: "Sent Payment",
    amount: "-25.50 π",
    recipient: "Smart Home Hub",
    time: "2 hours ago",
    icon: ArrowUpRight,
    color: "text-destructive",
  },
  {
    id: 2,
    type: "payment",
    action: "Received Payment",
    amount: "+150.00 π",
    recipient: "John Doe",
    time: "5 hours ago",
    icon: ArrowDownLeft,
    color: "text-secondary",
  },
  {
    id: 3,
    type: "verification",
    action: "Identity Verified",
    recipient: "Smart Home Hub",
    time: "1 day ago",
    icon: Shield,
    color: "text-primary",
  },
  {
    id: 4,
    type: "credential",
    action: "Credential Issued",
    recipient: "Driver's License",
    time: "2 days ago",
    icon: Key,
    color: "text-chart-3",
  },
]

export function RecentActivity() {
  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold">Recent Activity</h2>
        <button className="text-sm text-primary font-medium">See All</button>
      </div>

      <Card className="divide-y divide-border">
        {activities.map((activity) => {
          const Icon = activity.icon
          return (
            <div key={activity.id} className="p-4 flex items-center gap-4">
              <div className={`h-10 w-10 rounded-full bg-muted flex items-center justify-center ${activity.color}`}>
                <Icon className="h-5 w-5" />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <h3 className="font-medium text-sm">{activity.action}</h3>
                  {activity.amount && (
                    <span className={`text-sm font-semibold ${activity.color}`}>{activity.amount}</span>
                  )}
                </div>
                <p className="text-xs text-muted-foreground truncate">{activity.recipient}</p>
                <p className="text-xs text-muted-foreground mt-1">{activity.time}</p>
              </div>
            </div>
          )
        })}
      </Card>
    </div>
  )
}
