"use client";

import { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import {
  Search,
  HelpCircle,
  MessageSquare,
  Mail,
  Phone,
  CheckCircle,
  Clock,
  AlertCircle,
  ChevronDown,
} from "lucide-react";

export default function SupportPage() {
  const [user, setUser] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);

  useEffect(() => {
    const userData = localStorage.getItem("user");
    if (userData) {
      setUser(JSON.parse(userData));
    }
  }, []);

  const faqs = [
    {
      question: "How do I increase my rate limit?",
      answer:
        "You can increase your rate limit by upgrading to a higher tier plan. The Pro plan offers 50 requests/minute, while Enterprise plans can support up to 500 requests/minute. Visit the Billing page to upgrade.",
    },
    {
      question: "What audio formats are supported?",
      answer:
        "We support MP3, WAV, M4A, and FLAC formats for audio input. For output, we provide MP3, WAV, and OGG formats. The maximum file size is 200MB per upload.",
    },
    {
      question: "How is billing calculated?",
      answer:
        "Billing is based on your subscription plan and usage. The Free plan includes 500 requests/month at no cost. Pro plan is $49/month for 10,000 requests. Usage beyond your plan limits will be charged at $0.005 per additional request.",
    },
    {
      question: "Can I use custom voices?",
      answer:
        "Yes! Pro and Enterprise plans include voice cloning capabilities. You can create up to 3 custom voices on the Pro plan and unlimited voices on Enterprise. Simply upload a 30-second audio sample to get started.",
    },
    {
      question: "What's the maximum file size for uploads?",
      answer:
        "The maximum file size for audio uploads is 200MB. For larger files, we recommend splitting them into smaller chunks or using our batch processing API which supports files up to 1GB.",
    },
    {
      question: "How long are generated audio files stored?",
      answer:
        "Generated audio files are stored for 30 days by default. Pro and Enterprise users can configure longer retention periods. You can download files at any time during the retention period.",
    },
  ];

  const tickets = [
    {
      id: "#1234",
      subject: "API returning 429 error",
      status: "open",
      created: "2 hours ago",
      priority: "high",
    },
    {
      id: "#1233",
      subject: "Upgrade to Enterprise",
      status: "resolved",
      created: "1 day ago",
      priority: "normal",
    },
  ];

  const toggleFaq = (index: number) => {
    setExpandedFaq(expandedFaq === index ? null : index);
  };

  return (
    <DashboardLayout user={user}>
      <div className="max-w-6xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Support Center</h1>
          <p className="text-muted-foreground mt-1">
            We're here to help! Find answers or get in touch
          </p>
        </div>

        {/* Search */}
        <Card>
          <CardContent className="pt-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search for help articles..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <div className="grid gap-4 md:grid-cols-3">
          <Card className="hover:shadow-md transition-shadow cursor-pointer">
            <CardContent className="flex items-center gap-4 pt-6">
              <div className="p-3 bg-blue-500/10 rounded-lg">
                <Phone className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="font-semibold">Schedule Call</p>
                <p className="text-xs text-muted-foreground">Talk to our team</p>
              </div>
            </CardContent>
          </Card>

          <Card className="hover:shadow-md transition-shadow cursor-pointer">
            <CardContent className="flex items-center gap-4 pt-6">
              <div className="p-3 bg-green-500/10 rounded-lg">
                <MessageSquare className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <p className="font-semibold">Live Chat</p>
                <p className="text-xs text-muted-foreground">Chat with support</p>
              </div>
            </CardContent>
          </Card>

          <Card className="hover:shadow-md transition-shadow cursor-pointer">
            <CardContent className="flex items-center gap-4 pt-6">
              <div className="p-3 bg-purple-500/10 rounded-lg">
                <Mail className="h-6 w-6 text-purple-600" />
              </div>
              <div>
                <p className="font-semibold">Email Support</p>
                <p className="text-xs text-muted-foreground">Get help via email</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* System Status */}
        <Card className="border-green-200 dark:border-green-900 bg-green-50 dark:bg-green-950/20">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <p className="font-semibold">🟢 System Status: All systems operational</p>
            </div>
            <p className="text-sm text-muted-foreground mt-1 ml-7">
              Last checked: 2 minutes ago
            </p>
          </CardContent>
        </Card>

        {/* FAQs */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <HelpCircle className="h-5 w-5" />
              ❓ Frequently Asked Questions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {faqs.map((faq, index) => (
                <div key={index} className="border rounded-lg">
                  <button
                    onClick={() => toggleFaq(index)}
                    className="w-full flex items-center justify-between p-4 text-left hover:bg-muted/50 transition-colors"
                  >
                    <span className="font-medium">{faq.question}</span>
                    <ChevronDown
                      className={`h-4 w-4 transition-transform ${
                        expandedFaq === index ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {expandedFaq === index && (
                    <div className="px-4 pb-4 text-sm text-muted-foreground">
                      {faq.answer}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Contact Support Form */}
        <Card>
          <CardHeader>
            <CardTitle>📧 Contact Support</CardTitle>
          </CardHeader>
          <CardContent>
            <form className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="subject">Subject</Label>
                <Input id="subject" placeholder="Brief description of your issue" />
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="category">Category</Label>
                  <Select>
                    <SelectTrigger id="category">
                      <SelectValue placeholder="Select a category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="technical">Technical Issue</SelectItem>
                      <SelectItem value="billing">Billing Question</SelectItem>
                      <SelectItem value="feature">Feature Request</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="priority">Priority</Label>
                  <Select>
                    <SelectTrigger id="priority">
                      <SelectValue placeholder="Select priority" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  placeholder="Please provide detailed information about your issue..."
                  className="min-h-[150px] resize-none"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="attachment">Attachment (optional)</Label>
                <Input id="attachment" type="file" />
              </div>

              <div className="flex gap-2">
                <Button type="submit" className="flex-1">
                  Submit Ticket
                </Button>
                <Button type="button" variant="outline">
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Your Support Tickets */}
        <Card>
          <CardHeader>
            <CardTitle>🎫 Your Support Tickets</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {tickets.map((ticket) => (
                <div
                  key={ticket.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-4">
                    <div className="flex items-center justify-center w-10 h-10 rounded-full bg-muted">
                      {ticket.status === "open" ? (
                        <Clock className="h-5 w-5 text-blue-600" />
                      ) : (
                        <CheckCircle className="h-5 w-5 text-green-600" />
                      )}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-medium">{ticket.id}</p>
                        <Badge
                          variant={ticket.status === "open" ? "default" : "secondary"}
                        >
                          {ticket.status}
                        </Badge>
                        {ticket.priority === "high" && (
                          <Badge variant="destructive">High Priority</Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground">{ticket.subject}</p>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground">{ticket.created}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Contact Information */}
        <Card>
          <CardHeader>
            <CardTitle>📞 Contact Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <p className="font-medium mb-1">Email Support</p>
                <p className="text-sm text-muted-foreground">support@speechai.com</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Response time: Within 24 hours
                </p>
              </div>
              <div>
                <p className="font-medium mb-1">Enterprise Support</p>
                <p className="text-sm text-muted-foreground">enterprise@speechai.com</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Response time: Within 4 hours
                </p>
              </div>
              <div>
                <p className="font-medium mb-1">Sales Inquiries</p>
                <p className="text-sm text-muted-foreground">sales@speechai.com</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}

