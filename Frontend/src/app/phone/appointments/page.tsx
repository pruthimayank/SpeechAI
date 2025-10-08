"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, Clock, User, Phone, Video, MapPin, ArrowLeft, Plus } from "lucide-react";

export default function AppointmentsPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const userData = localStorage.getItem("user");
    if (userData) {
      setUser(JSON.parse(userData));
    }
  }, []);

  // Mock appointments data
  const appointments = [
    {
      id: "1",
      title: "Consultation Call",
      customerName: "John Doe",
      customerPhone: "+1 (555) 123-4567",
      date: "2025-10-09",
      time: "10:00 AM",
      duration: 30,
      type: "phone",
      status: "confirmed",
      agentName: "Appointment Scheduler",
      notes: "Customer interested in Pro plan",
    },
    {
      id: "2",
      title: "Product Demo",
      customerName: "Jane Smith",
      customerPhone: "+1 (555) 987-6543",
      date: "2025-10-09",
      time: "2:00 PM",
      duration: 45,
      type: "video",
      status: "confirmed",
      agentName: "Appointment Scheduler",
      notes: "Needs demo of voice cloning feature",
    },
    {
      id: "3",
      title: "Follow-up Meeting",
      customerName: "Bob Johnson",
      customerPhone: "+1 (555) 456-7890",
      date: "2025-10-10",
      time: "11:30 AM",
      duration: 30,
      type: "in-person",
      status: "pending",
      agentName: "Reception Assistant",
      address: "123 Main St, City, State",
    },
  ];

  const statusColors = {
    confirmed: "bg-green-500/10 text-green-700 dark:text-green-400 border-green-200 dark:border-green-900",
    pending: "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400 border-yellow-200 dark:border-yellow-900",
    cancelled: "bg-red-500/10 text-red-700 dark:text-red-400 border-red-200 dark:border-red-900",
  };

  const typeIcons = {
    phone: Phone,
    video: Video,
    "in-person": MapPin,
  };

  return (
    <DashboardLayout user={user}>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Button 
            variant="ghost" 
            size="icon"
            onClick={() => router.push("/phone/dashboard")}
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div className="flex-1">
            <h1 className="text-3xl font-bold">📅 Appointments</h1>
            <p className="text-muted-foreground mt-1">
              Manage appointments scheduled by your AI agents
            </p>
          </div>
          <Button className="gap-2">
            <Plus className="h-4 w-4" />
            New Appointment
          </Button>
        </div>

        {/* Stats */}
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total This Week</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">12</div>
              <p className="text-xs text-muted-foreground">+3 from last week</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Confirmed</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">8</div>
              <p className="text-xs text-muted-foreground">67% confirmation rate</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Upcoming Today</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">2</div>
              <p className="text-xs text-muted-foreground">Next at 10:00 AM</p>
            </CardContent>
          </Card>
        </div>

        {/* Appointments List */}
        <div>
          <h2 className="text-2xl font-bold mb-4">Upcoming Appointments</h2>
          <div className="space-y-4">
            {appointments.map((appointment) => {
              const TypeIcon = typeIcons[appointment.type as keyof typeof typeIcons];
              
              return (
                <Card key={appointment.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="pt-6">
                    <div className="flex items-start justify-between">
                      <div className="flex gap-4 flex-1">
                        {/* Icon */}
                        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                          <TypeIcon className="h-6 w-6 text-primary" />
                        </div>
                        
                        {/* Details */}
                        <div className="flex-1 space-y-3">
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className="font-semibold text-lg">{appointment.title}</h3>
                              <Badge className={statusColors[appointment.status as keyof typeof statusColors]}>
                                {appointment.status}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground">
                              Scheduled by {appointment.agentName}
                            </p>
                          </div>

                          <div className="grid gap-2 sm:grid-cols-2 text-sm">
                            <div className="flex items-center gap-2">
                              <User className="h-4 w-4 text-muted-foreground" />
                              <span>{appointment.customerName}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Phone className="h-4 w-4 text-muted-foreground" />
                              <span>{appointment.customerPhone}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Calendar className="h-4 w-4 text-muted-foreground" />
                              <span>{new Date(appointment.date).toLocaleDateString()}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Clock className="h-4 w-4 text-muted-foreground" />
                              <span>{appointment.time} ({appointment.duration} min)</span>
                            </div>
                          </div>

                          {appointment.address && (
                            <div className="flex items-start gap-2 text-sm">
                              <MapPin className="h-4 w-4 text-muted-foreground mt-0.5" />
                              <span className="text-muted-foreground">{appointment.address}</span>
                            </div>
                          )}

                          {appointment.notes && (
                            <div className="p-3 rounded-lg bg-muted">
                              <p className="text-sm">
                                <strong>Notes:</strong> {appointment.notes}
                              </p>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex flex-col gap-2">
                        <Button variant="outline" size="sm">
                          View Details
                        </Button>
                        <Button variant="outline" size="sm">
                          Reschedule
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>

        {/* Calendar Integration CTA */}
        <Card className="border-primary/50 bg-primary/5">
          <CardHeader>
            <CardTitle>📅 Connect Your Calendar</CardTitle>
            <CardDescription>
              Sync appointments with Google Calendar, Outlook, or Cal.com
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-2">
              <Button variant="outline">
                <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24">
                  <path fill="currentColor" d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/>
                </svg>
                Google Calendar
              </Button>
              <Button variant="outline">
                <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24">
                  <path fill="currentColor" d="M21 3a1 1 0 011 1v16a1 1 0 01-1 1H3a1 1 0 01-1-1V4a1 1 0 011-1h18zm-1 2H4v14h16V5zm-3 8h2v2h-2v-2zm-6 0h2v2h-2v-2zM6 13h2v2H6v-2zm6-4h2v2h-2V9zm-6 0h2v2H6V9z"/>
                </svg>
                Outlook
              </Button>
              <Button variant="outline">Cal.com</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}

