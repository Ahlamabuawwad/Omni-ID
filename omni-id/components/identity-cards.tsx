"use client"

import { User, Cpu, Bot, ChevronRight, Shield } from "lucide-react"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

const identities = [
  {
    id: 1,
    type: "Person",
    name: "Alex Morgan",
    did: "did:omni:0x7f9a...3c2e",
    icon: User,
    verified: true,
    color: "from-primary to-primary/70",
  },
  {
    id: 2,
    type: "Device",
    name: "Smart Home Hub",
    did: "did:omni:0x4b8d...9f1a",
    icon: Cpu,
    verified: true,
    color: "from-secondary to-secondary/70",
  },
  {
    id: 3,
    type: "Robot",
    name: "Assistant Bot v2",
    did: "did:omni:0x2e5c...7d4b",
    icon: Bot,
    verified: false,
    color: "from-chart-3 to-chart-3/70",
  },
]

export function IdentityCards() {
  return (
    <div className="mb-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold">My Identities</h2>
        <button className="text-sm text-primary font-medium">View All</button>
      </div>

      <div className="space-y-3">
        {identities.map((identity) => {
          const Icon = identity.icon
          return (
            <Card key={identity.id} className="p-4 cursor-pointer hover:shadow-md transition-shadow">
              <div className="flex items-center gap-4">
                <div
                  className={`h-12 w-12 rounded-xl bg-gradient-to-br ${identity.color} flex items-center justify-center text-white`}
                >
                  <Icon className="h-6 w-6" />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-semibold text-sm truncate">{identity.name}</h3>
                    {identity.verified && <Shield className="h-4 w-4 text-secondary flex-shrink-0" />}
                  </div>
                  <p className="text-xs text-muted-foreground font-mono truncate">{identity.did}</p>
                  <Badge variant="secondary" className="mt-2 text-xs">
                    {identity.type}
                  </Badge>
                </div>

                <ChevronRight className="h-5 w-5 text-muted-foreground flex-shrink-0" />
              </div>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
