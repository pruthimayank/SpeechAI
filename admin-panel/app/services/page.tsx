"use client";

import { useState, useEffect } from "react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Radio, Mic, MessageSquare, FileText } from "lucide-react";

export default function ServicesPage() {
  const [admin, setAdmin] = useState<any>(null);

  useEffect(() => {
    const adminData = localStorage.getItem("adminUser");
    if (adminData) {
      setAdmin(JSON.parse(adminData));
    }
  }, []);

  const services = [
    {
      name: "Text-to-Speech",
      status: "operational",
      uptime: "99.9%",
      icon: Mic,
      color: "from-blue-500 to-blue-600",
    },
    {
      name: "Speech-to-Text",
      status: "operational",
      uptime: "99.8%",
      icon: MessageSquare,
      color: "from-green-500 to-green-600",
    },
    {
      name: "Speech-to-Speech",
      status: "operational",
      uptime: "99.7%",
      icon: Radio,
      color: "from-purple-500 to-purple-600",
    },
    {
      name: "Text-to-Text",
      status: "operational",
      uptime: "99.9%",
      icon: FileText,
      color: "from-orange-500 to-orange-600",
    },
  ];

  return (
    <AdminLayout admin={admin}>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">🎤 Services Status</h1>
          <p className="text-muted-foreground mt-1">
            Monitor health and performance of all services
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {services.map((service) => {
            const Icon = service.icon;
            return (
              <Card key={service.name}>
                <CardHeader>
                  <div className={`h-12 w-12 rounded-xl bg-gradient-to-br ${service.color} flex items-center justify-center text-white mb-3`}>
                    <Icon className="h-6 w-6" />
                  </div>
                  <CardTitle className="text-lg">{service.name}</CardTitle>
                </CardHeader>
                <CardContent>
                  <Badge className="bg-green-500 mb-2">{service.status}</Badge>
                  <p className="text-sm text-muted-foreground">
                    Uptime: {service.uptime}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </AdminLayout>
  );
}

