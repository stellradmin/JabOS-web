import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Users,
  AlertTriangle,
  Mail,
  TrendingDown,
  TrendingUp,
  Minus,
  DollarSign,
} from "lucide-react";

interface EnhancedStatsCardsProps {
  analytics: {
    riskDistribution: {
      high: number;
      medium: number;
      low: number;
    };
    interventionsThisWeek: number;
    churnRate: number;
    totalAtRisk: number;
  };
}

export function EnhancedStatsCards({ analytics }: EnhancedStatsCardsProps) {
  const { riskDistribution, interventionsThisWeek, churnRate, totalAtRisk } =
    analytics;

  // Mock trend data - in production, compare with previous period
  const churnTrend = -2.3; // -2.3% from last month (improvement)
  const interventionTrend = 15; // +15% from last week
  const atRiskTrend = -5; // -5 members from yesterday

  const getTrendIcon = (trend: number) => {
    if (trend > 0) return <TrendingUp className="h-3 w-3" />;
    if (trend < 0) return <TrendingDown className="h-3 w-3" />;
    return <Minus className="h-3 w-3" />;
  };

  const getTrendColor = (trend: number, inverse = false) => {
    // inverse = true means lower is better (like churn rate)
    if (inverse) {
      if (trend < 0) return "text-green-600";
      if (trend > 0) return "text-destructive";
    } else {
      if (trend > 0) return "text-green-600";
      if (trend < 0) return "text-destructive";
    }
    return "text-muted-foreground";
  };

  // Calculate estimated value at risk (avg subscription value × at-risk members)
  const avgSubscriptionValue = 150; // $150/month - TODO: Get from org settings
  const valueAtRisk = totalAtRisk * avgSubscriptionValue;

  return (
    <div className="grid gap-4 md:grid-cols-4">
      {/* Total At Risk */}
      <Card className="p-4">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-muted-foreground" />
            <p className="text-sm font-medium">Total At Risk</p>
          </div>
          <Badge
            variant={atRiskTrend <= 0 ? "default" : "destructive"}
            className="text-xs"
          >
            {atRiskTrend > 0 ? "+" : ""}
            {atRiskTrend}
          </Badge>
        </div>
        <p className="text-2xl font-bold">{totalAtRisk}</p>
        <div className="flex items-center gap-4 mt-2">
          <p className="text-xs text-muted-foreground">
            <span className="text-destructive font-medium">
              {riskDistribution.high}
            </span>{" "}
            high
          </p>
          <p className="text-xs text-muted-foreground">
            <span className="text-yellow-600 font-medium">
              {riskDistribution.medium}
            </span>{" "}
            medium
          </p>
        </div>
      </Card>

      {/* Churn Rate */}
      <Card className="p-4">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-destructive" />
            <p className="text-sm font-medium">Churn Rate</p>
          </div>
          <div className={`flex items-center gap-1 text-xs ${getTrendColor(churnTrend, true)}`}>
            {getTrendIcon(churnTrend)}
            <span>{Math.abs(churnTrend)}%</span>
          </div>
        </div>
        <p className="text-2xl font-bold">{churnRate}%</p>
        <p className="text-xs text-muted-foreground mt-2">
          30+ days inactive
        </p>
        <div className="flex items-center gap-1 mt-1">
          {churnTrend < 0 && (
            <Badge variant="outline" className="text-xs text-green-600">
              Improving
            </Badge>
          )}
          {churnTrend > 0 && (
            <Badge variant="outline" className="text-xs text-destructive">
              Worsening
            </Badge>
          )}
        </div>
      </Card>

      {/* Interventions This Week */}
      <Card className="p-4">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Mail className="h-4 w-4 text-muted-foreground" />
            <p className="text-sm font-medium">Interventions</p>
          </div>
          <div className={`flex items-center gap-1 text-xs ${getTrendColor(interventionTrend)}`}>
            {getTrendIcon(interventionTrend)}
            <span>{Math.abs(interventionTrend)}%</span>
          </div>
        </div>
        <p className="text-2xl font-bold">{interventionsThisWeek}</p>
        <p className="text-xs text-muted-foreground mt-2">This week</p>
        <div className="flex items-center gap-1 mt-1">
          <Badge variant="outline" className="text-xs">
            Active engagement
          </Badge>
        </div>
      </Card>

      {/* Value at Risk */}
      <Card className="p-4">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <DollarSign className="h-4 w-4 text-muted-foreground" />
            <p className="text-sm font-medium">Value at Risk</p>
          </div>
        </div>
        <p className="text-2xl font-bold">
          ${valueAtRisk.toLocaleString()}
        </p>
        <p className="text-xs text-muted-foreground mt-2">
          Monthly recurring revenue
        </p>
        <div className="flex items-center gap-1 mt-1">
          <Badge variant="outline" className="text-xs">
            {totalAtRisk} members × ${avgSubscriptionValue}
          </Badge>
        </div>
      </Card>
    </div>
  );
}
