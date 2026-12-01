import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { MessageSquare, User, Bot, Clock } from "lucide-react";

interface ChatSession {
  id: string;
  employee: string;
  messages: number;
  lastMessage: string;
  timestamp: string;
  preview: string;
}

const mockChatSessions: ChatSession[] = [
  {
    id: "1",
    employee: "John Smith",
    messages: 5,
    lastMessage: "What is the leave policy?",
    timestamp: "10 minutes ago",
    preview: "According to our Leave Policy, employees are entitled to 21 days...",
  },
  {
    id: "2",
    employee: "Sarah Johnson",
    messages: 3,
    lastMessage: "How do I submit expenses?",
    timestamp: "25 minutes ago",
    preview: "For expense reimbursement, please submit your receipts through...",
  },
  {
    id: "3",
    employee: "Mike Brown",
    messages: 8,
    lastMessage: "Can I work from home on Friday?",
    timestamp: "1 hour ago",
    preview: "Work from home requests must be submitted at least 24 hours...",
  },
  {
    id: "4",
    employee: "Emily Davis",
    messages: 2,
    lastMessage: "What's the dress code?",
    timestamp: "2 hours ago",
    preview: "Our dress code policy follows a business casual approach...",
  },
  {
    id: "5",
    employee: "Alex Wilson",
    messages: 4,
    lastMessage: "When is the next holiday?",
    timestamp: "3 hours ago",
    preview: "The next company holiday is on January 26th for Republic Day...",
  },
  {
    id: "6",
    employee: "Lisa Chen",
    messages: 6,
    lastMessage: "How does the referral bonus work?",
    timestamp: "5 hours ago",
    preview: "Our employee referral program offers a bonus of ₹25,000...",
  },
];

const ChatHistory = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Chat History</h1>
        <p className="text-muted-foreground">
          View all conversations between employees and the AI assistant
        </p>
      </div>

      {/* Stats */}
      <div className="grid sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-accent flex items-center justify-center">
                <MessageSquare className="h-5 w-5 text-accent-foreground" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">156</p>
                <p className="text-sm text-muted-foreground">Total Conversations</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-accent flex items-center justify-center">
                <User className="h-5 w-5 text-accent-foreground" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">42</p>
                <p className="text-sm text-muted-foreground">Active Users Today</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-accent flex items-center justify-center">
                <Clock className="h-5 w-5 text-accent-foreground" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">2.3 min</p>
                <p className="text-sm text-muted-foreground">Avg. Session Duration</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Chat Sessions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5" />
            Recent Conversations
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[500px] pr-4">
            <div className="space-y-4">
              {mockChatSessions.map((session) => (
                <Card
                  key={session.id}
                  className="p-4 hover:shadow-md transition-shadow cursor-pointer"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center shrink-0">
                        <User className="h-5 w-5 text-secondary-foreground" />
                      </div>
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <p className="font-medium text-foreground">
                            {session.employee}
                          </p>
                          <Badge variant="outline" className="text-xs">
                            {session.messages} messages
                          </Badge>
                        </div>
                        <p className="text-sm text-foreground">
                          "{session.lastMessage}"
                        </p>
                        <div className="flex items-start gap-2 mt-2 p-2 bg-accent rounded-md">
                          <Bot className="h-4 w-4 text-accent-foreground mt-0.5 shrink-0" />
                          <p className="text-xs text-muted-foreground line-clamp-2">
                            {session.preview}
                          </p>
                        </div>
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground whitespace-nowrap">
                      {session.timestamp}
                    </p>
                  </div>
                </Card>
              ))}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
};

export default ChatHistory;
