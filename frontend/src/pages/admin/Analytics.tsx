import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  BarChart3,
  MessageSquare,
  HelpCircle,
  AlertCircle,
  TrendingUp,
  Users,
} from "lucide-react";

const stats = [
  {
    title: "Total Questions Asked",
    value: "2,847",
    change: "+18% from last month",
    icon: MessageSquare,
  },
  {
    title: "Frequently Asked Questions",
    value: "156",
    change: "Unique question patterns",
    icon: HelpCircle,
  },
  {
    title: "Unanswered Questions",
    value: "23",
    change: "Need document updates",
    icon: AlertCircle,
  },
  {
    title: "User Satisfaction",
    value: "94%",
    change: "+2% from last month",
    icon: TrendingUp,
  },
];

const frequentQuestions = [
  { question: "How many leave days do I have?", count: 234, percentage: 100 },
  { question: "What is the expense reimbursement process?", count: 187, percentage: 80 },
  { question: "Can I work from home?", count: 156, percentage: 67 },
  { question: "What are the office timings?", count: 134, percentage: 57 },
  { question: "How do I apply for sick leave?", count: 112, percentage: 48 },
  { question: "What is the notice period?", count: 98, percentage: 42 },
  { question: "How does the referral bonus work?", count: 87, percentage: 37 },
  { question: "What is the dress code?", count: 76, percentage: 32 },
];

const unansweredQuestions = [
  { question: "What's the policy on sabbatical leave?", asked: 12 },
  { question: "Can I transfer to another department?", asked: 8 },
  { question: "What are the promotion criteria?", asked: 7 },
  { question: "How does the ESOP program work?", asked: 5 },
  { question: "Is there a gym membership benefit?", asked: 4 },
];

const weeklyData = [
  { day: "Mon", questions: 145 },
  { day: "Tue", questions: 178 },
  { day: "Wed", questions: 156 },
  { day: "Thu", questions: 189 },
  { day: "Fri", questions: 134 },
  { day: "Sat", questions: 45 },
  { day: "Sun", questions: 23 },
];

const Analytics = () => {
  const maxQuestions = Math.max(...weeklyData.map((d) => d.questions));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Analytics</h1>
        <p className="text-muted-foreground">
          Insights into your AI assistant's performance and usage patterns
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
        {/* Weekly Activity Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Weekly Activity
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-end justify-between gap-2 h-48">
              {weeklyData.map((item, index) => (
                <div key={index} className="flex-1 flex flex-col items-center gap-2">
                  <div
                    className="w-full bg-primary rounded-t-md transition-all hover:opacity-80"
                    style={{
                      height: `${(item.questions / maxQuestions) * 100}%`,
                      minHeight: "8px",
                    }}
                  />
                  <span className="text-xs text-muted-foreground">{item.day}</span>
                </div>
              ))}
            </div>
            <div className="mt-4 pt-4 border-t border-border">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Total this week</span>
                <span className="font-semibold text-foreground">
                  {weeklyData.reduce((acc, curr) => acc + curr.questions, 0)} questions
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* User Activity */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              User Activity
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <div className="flex items-center justify-between p-4 bg-accent rounded-lg">
                <div>
                  <p className="text-2xl font-bold text-foreground">86</p>
                  <p className="text-sm text-muted-foreground">Active Users</p>
                </div>
                <Badge variant="default">+12% this week</Badge>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 border border-border rounded-lg">
                  <p className="text-lg font-semibold text-foreground">4.2</p>
                  <p className="text-xs text-muted-foreground">
                    Avg. questions per user
                  </p>
                </div>
                <div className="p-4 border border-border rounded-lg">
                  <p className="text-lg font-semibold text-foreground">2.8 min</p>
                  <p className="text-xs text-muted-foreground">
                    Avg. session duration
                  </p>
                </div>
                <div className="p-4 border border-border rounded-lg">
                  <p className="text-lg font-semibold text-foreground">78%</p>
                  <p className="text-xs text-muted-foreground">Return rate</p>
                </div>
                <div className="p-4 border border-border rounded-lg">
                  <p className="text-lg font-semibold text-foreground">1.2s</p>
                  <p className="text-xs text-muted-foreground">
                    Avg. response time
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Frequently Asked Questions */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <HelpCircle className="h-5 w-5" />
              Frequently Asked Questions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {frequentQuestions.map((item, index) => (
                <div key={index} className="space-y-1">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-foreground truncate pr-4">
                      {item.question}
                    </span>
                    <span className="text-muted-foreground shrink-0">
                      {item.count}
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-accent overflow-hidden">
                    <div
                      className="h-full bg-primary rounded-full"
                      style={{ width: `${item.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Unanswered Questions */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5" />
              Unanswered Questions
              <Badge variant="destructive" className="ml-2">
                {unansweredQuestions.length} pending
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              These questions couldn't be answered. Consider adding relevant
              documents.
            </p>
            <div className="space-y-3">
              {unansweredQuestions.map((item, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-3 bg-accent rounded-lg"
                >
                  <span className="text-sm text-foreground">{item.question}</span>
                  <Badge variant="secondary">{item.asked} times</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Analytics;
