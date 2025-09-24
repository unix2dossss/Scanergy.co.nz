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

    const [getInfo, setInfo] = useState({
        username: "",
        password: "",
      });

    const [getError, setError] = useState("");
    const [getSuccess, setSuccess] = useState("");

    const forgetPassword = async () => {
        const response = await fetch(`/api/forgotpassword`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ userEmail: getInfo.username }),
          });
      
          const data = await response.json();

          if(data.error){
            setError(data.error);
            return;
          }

          setSuccess(data.message);
        }
      
    
  return (
    <Tabs className="w-full" defaultValue="login">
      <TabsContent value="login" className="pt-6">
        <h2 className="text-xl font-medium mb-4">Reset Password</h2>
        <form
          className="w-full space-y-4 text-left"
          onSubmit={(e) => {
            e.preventDefault();
            forgetPassword();
          }}
        >
          <div>
            <Label htmlFor="login-username">Email</Label>
            <div className="relative mt-1">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 opacity-60" />
              <Input
                id="login-username"
                value={getInfo.username}
                onChange={(e) =>
                  setInfo({ ...getInfo, username: e.target.value })
                }
                className="pl-9 pr-9"
                type="email"
                required
              />
            </div>
            {
              getError || getSuccess ? (
                getError ? (
                  <p className="relative text-sm text-red-500 mt-1">{getError}</p>
                )
                :
                (
                  <p className="relative text-sm text-green-500 mt-1">{getSuccess}</p>
                )
                
              ) :
              (
                <p className="mt-2 text-sm text-muted-foreground">
                    Enter your email address to receive a password reset link.
                  </p>   
              )   
            } 

            
           
          </div>

          <button
            type="submit"
            className="cursor-pointer w-full bg-primary text-white py-2 px-4 rounded-md hover:bg-primary/90 transition"
          >
            Send reset link
          </button>
        </form>
      </TabsContent>
    </Tabs>
  );
}