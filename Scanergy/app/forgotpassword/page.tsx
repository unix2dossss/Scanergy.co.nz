"use client";

import { Suspense, useState } from "react";
import Image from "next/image";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { User, ArrowLeft } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";


export default function Page() {
  const router = useRouter();
    return (
      <main className="min-h-dvh flex items-center justify-center bg-background px-4 py-4">
        <Card className="w-full max-w-sm border-0">
          <div className="flex px-4">
          <Button type="submit" onClick={() => router.push("/login")}  variant="ghost" size="icon" className="shrink-0  cursor-pointer">
            <ArrowLeft className="h-5 w-5" />
          </Button>
          </div>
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
              {/* <Image
                src="/svgicon.svg"
                alt="Scanergy"
                width={116}
                height={116}
                className="rounded-xl"
              /> */}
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

    <div className="relative w-full">
    {/* <Tabs className="w-full" defaultValue="login">
      <TabsContent value="login" className="pt-6"> */}
        <h2 className="text-xl font-medium mb-2">Reset Password</h2>
        <form
          className="w-full max-w-xs mx-auto space-y-4 text-center"
          onSubmit={(e) => {
            e.preventDefault();
            forgetPassword();
          }}
        >
          <div>
            <Label htmlFor="login-username">Email</Label>
            <div className="relative mt-1">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4" />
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
                  <div className="rounded-md bg-green-500/10 border border-green-500/50 text-green-600 px-3 py-2 mt-4 text-sm">
                      <p className="text-green-500 text-sm">Password reset link sent to your inbox!</p>
                  </div>
                  // <p className="relative text-sm text-green-500 mt-1">Password reset link sent to your inbox!</p>
                )
                
              ) :
              (
                <p className="mt-2 text-sm text-muted-foreground">
                    Enter your email address to receive a password reset link.
                  </p>   
              )   
            } 

            
           
          </div>
          <div className="flex justify-center">
            <Button type="submit" className="w-40 cursor-pointer">
              Send reset link
            </Button>
          </div>
        </form>
      {/* </TabsContent>
    </Tabs> */}
    </div>
  );
}