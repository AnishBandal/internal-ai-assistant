import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  FileText, 
  MessageSquare, 
  HelpCircle, 
  TrendingUp,
  Users,
  Clock
} from "lucide-react";

const stats = [
  {
    title: "Total Documents",
    value: "24",
    change: "+3 this week",
    icon: FileText,
    trend: "up",
  },
  {
    title: "Questions Asked",
    value: "1,247",
    change: "+12% from last month",
    icon: MessageSquare,
    trend: "up",
  },
  {
    title: "Active Employees",
    value: "86",
    change: "Using the assistant",
    icon: Users,
    trend: "neutral",
  },
  {
    title: "Avg. Response Time",
    value: "1.2s",
    change: "-0.3s improvement",
    icon: Clock,
    trend: "up",
  },
];

const recentQuestions = [
  {
    question: "What is the leave policy for new employees?",
    time: "2 minutes ago",
    answered: true,
  },
  {
    question: "How do I submit an expense report?",
    time: "15 minutes ago",
    answered: true,
  },
  {
    question: "What are the work from home guidelines?",
    time: "1 hour ago",
    answered: true,
  },
  {
    question: "When is the next company holiday?",
    time: "2 hours ago",
    answered: true,
  },
  {
    question: "What is the dress code policy?",
    time: "3 hours ago",
    answered: false,
  },
];

const popularTopics = [
  { topic: "Leave Policy", count: 156 },
  { topic: "Expense Reimbursement", count: 124 },
  { topic: "Work From Home", count: 98 },
  { topic: "Onboarding", count: 87 },
  { topic: "Benefits", count: 76 },
];

const Overview = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Dashboard Overview</h1>
        <p className="text-muted-foreground">
          Monitor your AI assistant's performance and usage
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <Card key={index}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-10 h-10 rounded-lg bg-accent flex items-center justify-center">
                  <stat.icon className="h-5 w-5 text-accent-foreground" />
                </div>
                {stat.trend === "up" && (
                  <TrendingUp className="h-4 w-4 text-chart-1" />
                )}
              </div>
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">{stat.title}</p>
                <p className="text-2xl font-bold text-foreground">{stat.value}</p>
                <p className="text-xs text-muted-foreground">{stat.change}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent Questions */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <HelpCircle className="h-5 w-5" />
              Recent Questions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentQuestions.map((item, index) => (
                <div
                  key={index}
                  className="flex items-start justify-between gap-4 pb-4 border-b border-border last:border-0 last:pb-0"
                >
                  <div className="space-y-1">
                    <p className="text-sm text-foreground">{item.question}</p>
                    <p className="text-xs text-muted-foreground">{item.time}</p>
                  </div>
                  <Badge variant={item.answered ? "default" : "secondary"}>
                    {item.answered ? "Answered" : "Pending"}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Popular Topics */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Popular Topics
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {popularTopics.map((item, index) => (
                <div key={index} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-foreground">{item.topic}</span>
                    <span className="text-sm text-muted-foreground">
                      {item.count} questions
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-accent overflow-hidden">
                    <div
                      className="h-full bg-primary rounded-full transition-all"
                      style={{
                        width: `${(item.count / popularTopics[0].count) * 100}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Overview;
