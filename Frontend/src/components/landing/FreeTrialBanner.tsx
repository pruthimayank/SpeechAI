"use client";

import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Zap, ArrowRight } from "lucide-react";
import { getRemainingConversions, isLoggedIn } from "@/lib/rateLimiter";
import { useRouter } from "next/navigation";

export function FreeTrialBanner() {
  const [remaining, setRemaining] = useState<number>(10);
  const [loggedIn, setLoggedIn] = useState(false);
  const router = useRouter();

  useEffect(() => {
    setLoggedIn(isLoggedIn());
    setRemaining(getRemainingConversions());

    // Update every second
    const interval = setInterval(() => {
      setLoggedIn(isLoggedIn());
      setRemaining(getRemainingConversions());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // Don't show banner if logged in
  if (loggedIn) {
    return null;
  }

  // Don't show if no conversions left (show in service pages instead)
  if (remaining === 0) {
    return (
      <Card className="border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/20">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-500/10">
                <Zap className="h-5 w-5 text-red-600 dark:text-red-400" />
              </div>
              <div>
                <p className="font-semibold text-red-900 dark:text-red-100">
                  Free Trial Limit Reached
                </p>
                <p className="text-sm text-red-700 dark:text-red-300">
                  Sign up now to continue with unlimited access!
                </p>
              </div>
            </div>
            <Button
              onClick={() => router.push("/signup")}
              className="gap-2 bg-red-600 hover:bg-red-700"
            >
              Sign Up Now
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-yellow-200 dark:border-yellow-900 bg-yellow-50 dark:bg-yellow-950/20">
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-yellow-500/10">
              <Zap className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />
            </div>
            <div>
              <p className="font-semibold text-yellow-900 dark:text-yellow-100">
                ⚡ FREE TRIAL ACTIVE
              </p>
              <p className="text-sm text-yellow-700 dark:text-yellow-300">
                You have <strong>{remaining}</strong> free conversion{remaining !== 1 ? "s" : ""} left today!
              </p>
            </div>
          </div>
          <Button
            variant="outline"
            onClick={() => router.push("/signup")}
            className="gap-2 border-yellow-600 text-yellow-900 hover:bg-yellow-100 dark:text-yellow-100 dark:hover:bg-yellow-900/20"
          >
            Sign up for unlimited
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

