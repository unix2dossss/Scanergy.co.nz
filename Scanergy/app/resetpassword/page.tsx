"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Eye, EyeOff, User, Lock } from "lucide-react";
import { createClientComponentClient } from "@supabase/auth-helpers-nextjs"
import { supabase } from "@/lib/supabase/client";
import { setSourceMapsEnabled } from "process";
import { setupFsCheck } from "next/dist/server/lib/router-utils/filesystem";

export default function Page() {
    return (
      <main className="min-h-dvh flex items-center justify-center bg-background px-4 py-8">
        <Card className="w-full max-w-sm border-0">
          <CardContent className="p-0 flex flex-col items-center text-center">
            <div className="mt-2 mb-6">
              <h1 className="text-3xl font-semibold tracking-tight">Scanergy</h1>
            </div>
  
            <div className="mb-6">
              <Image
                src="/icon.png"
                alt="Scanergy"
                width={96}
                height={96}
                className="rounded-xl"
              />
            </div>
  
            <Suspense fallback={<div>Loading...</div>}>
              <AuthTabs />
            </Suspense>
          </CardContent>
        </Card>
      </main>
    );
  }  

function AuthTabs() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [getInfo, setInfo] = useState({ password: "" });
  const [confirmGetInfo, confirmSetInfo] = useState({ password: "" });

  const [passwordMatch, setPasswordMatch] = useState(false);
  const [passwordMatchError, setPasswordMatchError] = useState(false);
  const [sessionReady, setSessionReady] = useState(false);

  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const run = async () => {
      const token = searchParams.get("token_hash");
      const type = searchParams.get("type");

      if (token && type === "recovery") {
        const { data, error } = await supabase.auth.verifyOtp({
          token_hash: token,
          type: "recovery",
        });

        if (error) {
          setErrorMessage(`Session error: ${error.message}`);
        } else if (data.session) {
          setSessionReady(true);
        }
      }
    };

    run();
  }, [searchParams]);

  
  const handleSubmit = async () => {
    setErrorMessage("");
    
    if(getInfo.password !== confirmGetInfo.password) {
        setErrorMessage("Passwords do not match");
        return;
    }

    if(!sessionReady){
      setErrorMessage("Recovery session not valid or expired, please go back to reset password page and try again with a new link");
      return;
    }

    const { data, error } = await supabase.auth.updateUser({
      password: getInfo.password,
    });

    if(error){
      setErrorMessage(error.message);
      return;
    }

    router.push("/login?message=resetpassword");
  }

  return (
    <Tabs className="w-full" defaultValue="login">
      <TabsContent value="login" className="pt-6">
        <h2 className="text-xl font-medium mb-4">Reset Password</h2>
        <form
          className="w-full space-y-4 text-left"
          onSubmit={(e) => {
            e.preventDefault();
            handleSubmit();
          }}
        >
          <div>
            <Label htmlFor="new-password">New Password:</Label>
            <Input
              id="new-password"
              value={getInfo.password}
              onChange={(e) => setInfo({ ...getInfo, password: e.target.value })}
              type="password"
              required
            />
            <Label htmlFor="confirm-password">Confirm New Password:</Label>
            <Input
              id="confirm-password"
              value={confirmGetInfo.password}
              onChange={(e) =>
                confirmSetInfo({ ...confirmGetInfo, password: e.target.value })
              }
              type="password"
              required
            />
          </div>

          <button
            type="submit"
            className="cursor-pointer w-full bg-primary text-white py-2 px-4 rounded-md hover:bg-primary/90 transition"
          >
            Update password
          </button>

            {errorMessage && (
            <p className="text-red-500 text-sm mt-1">{errorMessage}</p>
          )}
        </form>
      </TabsContent>
    </Tabs>
  );
}
