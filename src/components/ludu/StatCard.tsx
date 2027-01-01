import { Card, CardContent } from "@/components/ui/card";
import { type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { AnimatedNumber } from "./AnimatedNumber";

interface StatCardProps {
  label: string;
  value: string | number;
  icon?: ReactNode;
  className?: string;
  subValue?: string | number;
  trend?: {
    value: string;
    isPositive: boolean;
  };
  variant?: "default" | "gold" | "blue" | "green" | "red";
}

export function StatCard({ label, value, icon, className, subValue, trend, variant = "default" }: StatCardProps) {
  const variantStyles = {
    default: "bg-card border-muted/50",
    gold: "bg-gradient-to-br from-ludu-gold/20 to-ludu-gold/5 border-ludu-gold/20",
    blue: "bg-gradient-to-br from-ludu-blue/20 to-ludu-blue/5 border-ludu-blue/20",
    green: "bg-gradient-to-br from-ludu-green/20 to-ludu-green/5 border-ludu-green/20",
    red: "bg-gradient-to-br from-ludu-red/20 to-ludu-red/5 border-ludu-red/20",
  };

  const textColors = {
    default: "text-ludu-gold",
    gold: "text-ludu-gold",
    blue: "text-ludu-blue",
    green: "text-ludu-green",
    red: "text-ludu-red",
  };

  return (
    <motion.div
      whileTap={{ scale: 0.98 }}
      className="h-full w-full"
    >
      <Card className={cn(
        "h-full overflow-hidden border card-shadow inner-glow",
        variantStyles[variant],
        className
      )}>
        <CardContent className="relative flex h-full flex-col items-start p-4 text-left">
          {icon && (
            <div className={cn(
              "mb-3 flex h-8 w-8 items-center justify-center rounded-xl bg-background/40",
              textColors[variant]
            )}>
              {icon}
            </div>
          )}
          <div className="flex flex-col items-start">
            <div className="text-[26px] font-black tabular-nums text-foreground leading-tight tracking-tight"><AnimatedNumber value={value} /></div>
            {subValue && (
              <div className="mt-1 text-[11px] font-medium text-muted-foreground">
                {subValue}
              </div>
            )}
          </div>
          <div className="mt-2 text-xs font-bold leading-snug text-muted-foreground">
            {label}
          </div>
          {trend && (
            <div className={cn(
              "mt-2 text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-widest ring-1 ring-inset",
              trend.isPositive 
                ? "bg-ludu-green/10 text-ludu-green ring-ludu-green/20" 
                : "bg-ludu-red/10 text-ludu-red ring-ludu-red/20"
            )}>
              {trend.value}
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
