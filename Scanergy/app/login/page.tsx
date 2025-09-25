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

function AuthSkeleton() {
  return (
    <div className="w-full">
      <div className="h-10 w-full rounded-md bg-muted" />
      <div className="mt-6 space-y-3">
        <div className="h-5 w-1/3 rounded bg-muted" />
        <div className="h-10 w-full rounded bg-muted" />
        <div className="h-5 w-1/3 rounded bg-muted" />
        <div className="h-10 w-full rounded bg-muted" />
        <div className="h-10 w-full rounded bg-muted" />
      </div>
    </div>
  );
}

export default function Page() {
  return (
    <main className="min-h-dvh flex items-center justify-center bg-background px-4 py-8">
      <Card className="w-full max-w-sm border-0 shadow-none">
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

          <Suspense fallback={<AuthSkeleton />}>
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

  const initialTab = useMemo<"login" | "signup">(() => {
    const q = searchParams.get("tab");
    return q === "signup" ? "signup" : "login";
  }, [searchParams]);

  const signoutMessage = () => {
    const message = searchParams.get("message");
    if (!message) return;

    if (message === "signout")
      return <p className="text-green-500 text-sm mb-4">Successfully signed out</p>;
    if (message === "resetpassword")
      return <p className="text-green-500 text-sm mb-4">Successful password reset</p>;
  };

  const [tab, setTab] = useState<"login" | "signup">(initialTab);
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [showSignupPassword, setShowSignupPassword] = useState(false);
  const [showSignupConfirm, setShowSignupConfirm] = useState(false);

  const [getSignUpForm, setSignUpForm] = useState({
    username: "",
    password: "",
    confirmpassword: "",
    fullname: "",
  });
  const [getTerms, setTerms] = useState(false);

  const [getSignInForm, setSignInForm] = useState({
    username: "",
    password: "",
  });

  const [signupErrors, setSignupErrors] = useState<{
    fullname?: string;
    username?: string;
    password?: string;
    confirmpassword?: string;
    terms?: string;
    overall?: string;
  }>({});
  const [signinErrors, setSigninErrors] = useState<{
    username?: string;
    password?: string;
    overall?: string;
  }>({});

  // animation states
  const [isLoading, setIsLoading] = useState(false);
  const [banner, setBanner] = useState<null | { type: "error" | "success"; text: string }>(null);

  const signUp = async () => {
    const errors: typeof signupErrors = {};
    if (!getSignUpForm.fullname) errors.fullname = "Full name is required";
    if (!getSignUpForm.username) errors.username = "Email is required";
    if (!getSignUpForm.password) errors.password = "Password is required";
    if (!getSignUpForm.confirmpassword) errors.confirmpassword = "Confirm your password";
    if (!getTerms) errors.terms = "Please tick terms and service";
    else if (getSignUpForm.confirmpassword !== getSignUpForm.password) {
      errors.confirmpassword = "Passwords do not match";
    }

    if (
      getSignUpForm.password.length < 6 ||
      !getSignUpForm.password.match(/\d/)
    ) {
      errors.password = "Password must be at least 6 characters with at least one number";
    }

    setSignupErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setIsLoading(true);
    setBanner(null);
    try {
      const response = await fetch(`/api/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userEmail: getSignUpForm.username,
          userPassword: getSignUpForm.password,
          userFullName: getSignUpForm.fullname,
        }),
      });

      const data = await response.json();
      if (!data.error) {
        setBanner({ type: "success", text: "Account created. Please log in." });
        setTimeout(() => {
          setIsLoading(false);
          setTab("login");
        }, 900);
      } else {
        setBanner({ type: "error", text: data.error ?? "Signup failed." });
        setTimeout(() => setIsLoading(false), 1200);
      }
    } catch (_) {
      setBanner({ type: "error", text: "Network error. Please try again." });
      setTimeout(() => setIsLoading(false), 1200);
    }
  };

  const signIn = async () => {
    const errors: typeof signinErrors = {};
    if (!getSignInForm.username) errors.username = "Email is required";
    if (!getSignInForm.password) errors.password = "Password is required";

    setSigninErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setIsLoading(true);
    setBanner(null);
    try {
      const response = await fetch(`/api/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userEmail: getSignInForm.username,
          userPassword: getSignInForm.password,
        }),
      });

      const data = await response.json();

      if (response.status === 401 || data.error) {
        setBanner({ type: "error", text: "Wrong credentials, please try again." });
        setTimeout(() => setIsLoading(false), 1200);
        return;
      }

      setBanner({ type: "success", text: "Login successful!" });
      setTimeout(() => router.push("/capture"), 900);
    } catch (_) {
      setBanner({ type: "error", text: "Network error. Please try again." });
      setTimeout(() => setIsLoading(false), 1200);
    }
  };

  useEffect(() => {
    const url = new URL(window.location.href);
    if (url.searchParams.get("tab") !== tab) {
      url.searchParams.set("tab", tab);
      router.replace(`${url.pathname}?${url.searchParams.toString()}`);
    }
  }, [tab, router]);

  return (
    <div className="relative w-full">
      <Tabs value={tab} onValueChange={(v) => setTab(v as "login" | "signup")} className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="login">Login</TabsTrigger>
          <TabsTrigger value="signup">Create account</TabsTrigger>
        </TabsList>

        <div>{signoutMessage()}</div>

        {/* Login */}
        <TabsContent value="login" className="pt-6">
          <h2 className="text-xl font-medium mb-4">Welcome back</h2>
          {signinErrors.overall && (
            <p className="relative text-sm text-red-500 mt-1">{signinErrors.overall}</p>
          )}
          <form
            className="w-full space-y-4 text-left"
            onSubmit={(e) => {
              e.preventDefault();
              signIn();
            }}
          >
            <div>
              <Label htmlFor="login-username">Email</Label>
              <div className="relative mt-1">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 opacity-60" />
                <Input
                  id="login-username"
                  type="email"
                  value={getSignInForm.username}
                  onChange={(e) => setSignInForm({ ...getSignInForm, username: e.target.value })}
                  className={`pl-9 pr-9 ${signinErrors.username ? "border-red-500" : ""}`}
                />
              </div>
              {signinErrors.username && (
                <p className="relative text-sm text-red-500 mt-1">{signinErrors.username}</p>
              )}
            </div>

            <div>
              <Label htmlFor="login-password">Password</Label>
              <div className="relative mt-1">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 opacity-60" />
                <Input
                  id="login-password"
                  type={showLoginPassword ? "text" : "password"}
                  value={getSignInForm.password}
                  onChange={(e) => setSignInForm({ ...getSignInForm, password: e.target.value })}
                  className={`pl-9 pr-9 ${signinErrors.password ? "border-red-500" : ""}`}
                />
                <button
                  type="button"
                  aria-label={showLoginPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowLoginPassword((v) => !v)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-md hover:bg-accent"
                >
                  {showLoginPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {signinErrors.password && (
                <p className="relative text-sm text-red-500 mt-1">{signinErrors.password}</p>
              )}
            </div>

            <div className="flex items-center justify-between">
              <Link
                href="/forgetpassword"
                type="button"
                className="text-sm underline underline-offset-4 cursor-pointer"
                onClick={() => router.push("/forgetpassword")}
              >
                Forgot password?
              </Link>
            </div>

            <Button type="submit" className="w-full cursor-pointer" disabled={isLoading}>
              Login
            </Button>

            <p className="text-center text-sm text-muted-foreground">
              New here?{" "}
              <button
                type="button"
                onClick={() => setTab("signup")}
                className="underline underline-offset-4"
              >
                Create an account
              </button>
            </p>
          </form>
        </TabsContent>

        {/* Signup */}
        <TabsContent value="signup" className="pt-6">
          <h2 className="text-xl font-medium mb-4">Create your account</h2>
          {signupErrors.overall && (
            <p className="relative text-sm text-red-500 mt-1">{signupErrors.overall}</p>
          )}
          <form
            className="w-full space-y-4 text-left"
            onSubmit={(e) => {
              e.preventDefault();
              signUp();
            }}
          >
            <div>
              <Label htmlFor="signup-name">Full name</Label>
              <div className="relative mt-1">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 opacity-60" />
                <Input
                  id="signup-name"
                  value={getSignUpForm.fullname}
                  onChange={(e) => setSignUpForm({ ...getSignUpForm, fullname: e.target.value })}
                  className={`pl-9 pr-9 ${signupErrors.fullname ? "border-red-500" : ""}`}
                />
              </div>
              {signupErrors.fullname && (
                <p className="relative text-sm text-red-500 mt-1">{signupErrors.fullname}</p>
              )}
            </div>

            <div>
              <Label htmlFor="signup-username">Email</Label>
              <div className="relative mt-1">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 opacity-60" />
                <Input
                  id="signup-username"
                  type="email"
                  value={getSignUpForm.username}
                  onChange={(e) => setSignUpForm({ ...getSignUpForm, username: e.target.value })}
                  className={`pl-9 pr-9 ${signupErrors.username ? "border-red-500" : ""}`}
                />
              </div>
              {signupErrors.username && (
                <p className="relative text-sm text-red-500 mt-1">{signupErrors.username}</p>
              )}
            </div>

            <div>
              <Label htmlFor="signup-password">Password</Label>
              <div className="relative mt-1">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 opacity-60" />
                <Input
                  id="signup-password"
                  type={showSignupPassword ? "text" : "password"}
                  value={getSignUpForm.password}
                  onChange={(e) => setSignUpForm({ ...getSignUpForm, password: e.target.value })}
                  className={`pl-9 pr-9 ${signupErrors.password ? "border-red-500" : ""}`}
                />
                <button
                  type="button"
                  aria-label={showSignupPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowSignupPassword((v) => !v)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-md hover:bg-accent"
                >
                  {showSignupPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {signupErrors.password && (
                <p className="relative text-sm text-red-500 mt-1">{signupErrors.password}</p>
              )}
            </div>

            <div>
              <Label htmlFor="signup-confirm">Confirm password</Label>
              <div className="relative mt-1">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 opacity-60" />
                <Input
                  id="signup-confirm"
                  type={showSignupConfirm ? "text" : "password"}
                  value={getSignUpForm.confirmpassword}
                  onChange={(e) =>
                    setSignUpForm({ ...getSignUpForm, confirmpassword: e.target.value })
                  }
                  className={`pl-9 pr-9 ${signupErrors.confirmpassword ? "border-red-500" : ""}`}
                />
                <button
                  type="button"
                  aria-label={showSignupConfirm ? "Hide password" : "Show password"}
                  onClick={() => setShowSignupConfirm((v) => !v)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-md hover:bg-accent"
                >
                  {showSignupConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {signupErrors.confirmpassword && (
                <p className="relative text-sm text-red-500 mt-1">{signupErrors.confirmpassword}</p>
              )}
            </div>

            <label className="flex items-center gap-2 text-sm">
              <Checkbox
                id="terms"
                checked={getTerms}
                onCheckedChange={(checked) => setTerms(!!checked)}
              />
              <span>
                I agree to the <a className="underline underline-offset-4" href="#">Terms</a> &{" "}
                <a className="underline underline-offset-4" href="#">Privacy</a>
              </span>
            </label>
            {signupErrors.terms && (
              <p className="relative text-sm text-red-500 mt-1">{signupErrors.terms}</p>
            )}

            <Button type="submit" className="w-full cursor-pointer" disabled={isLoading}>
              Create account
            </Button>

            <p className="text-center text-sm text-muted-foreground">
              Already have an account?{" "}
              <button
                type="button"
                onClick={() => setTab("login")}
                className="underline underline-offset-4"
              >
                Log in
              </button>
            </p>
          </form>
        </TabsContent>
      </Tabs>

      {/* Overlay with spinner + banner */}
      {isLoading && (
        <div className="pointer-events-auto fixed inset-0 z-50 grid place-items-center bg-black/50 backdrop-blur-sm">
          <div
            className={[
              "flex w-[min(92vw,28rem)] flex-col items-center gap-3 rounded-xl border px-6 py-5 text-center",
              banner?.type === "error"
                ? "border-red-500/30 bg-red-500/10 text-red-200"
                : banner?.type === "success"
                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-200"
                : "bg-background/90 text-foreground",
            ].join(" ")}
            role="alert"
          >
            <span className="h-8 w-8 animate-spin rounded-full border-2 border-current border-t-transparent" />
            <div className="text-sm">
              {banner?.text ?? (tab === "login" ? "Signing in…" : "Processing…")}
            </div>
          </div>

          <div className="flex items-center justify-between">
            {/* <label className="flex items-center gap-2 text-sm">
              <Checkbox id="rememzber" defaultChecked />
              <span>Remember me</span>
            </label> */}
            <Link
              href="#"
              className="text-sm underline underline-offset-4"
              onClick={(e) => e.preventDefault()}
            >
              Forgot password?
            </Link>
          </div>

          <Button type="submit" className="w-full cursor-pointer">
            Login
          </Button>

          <p className="text-center text-sm text-muted-foreground">
            New here?{" "}
            <button
              type="button"
              onClick={() => setTab("signup")}
              className="underline underline-offset-4"
            >
              Create an account
            </button>
          </p>
        </form>
      </TabsContent>

      <TabsContent value="signup" className="pt-6">
        <h2 className="text-xl font-medium mb-4">Create your account</h2>
        {signupErrors.overall && <p className="relative text-sm text-red-500 mt-1">{signupErrors.overall}</p>}
        <form className="w-full space-y-4 text-left" onSubmit={(e) => { e.preventDefault(); signUp(); }}>
          <div>
            <Label htmlFor="signup-name">Full name</Label>
            <div className="relative mt-1">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 opacity-60" />
              <Input 
                id="signup-name"  
                value={getSignUpForm.fullname}
                onChange={e => setSignUpForm({ ...getSignUpForm, fullname: e.target.value })}
                className={`pl-9 pr-9 ${signupErrors.fullname ? "border-red-500" : ""}`}
                />
                
            </div>
            {signupErrors.fullname && <p className="relative text-sm text-red-500 mt-1">{signupErrors.fullname}</p>}
          </div>

          <div>
            <Label htmlFor="signup-username">Email</Label>
            <div className="relative mt-1">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 opacity-60" />
              <Input 
                id="signup-username" 
                type="email"
                value={getSignUpForm.username}
                onChange={e => setSignUpForm({ ...getSignUpForm, username: e.target.value })}
                className={`pl-9 pr-9 ${signupErrors.username ? "border-red-500" : ""}`}
                />

            </div>
            {signupErrors.username && <p className="relative text-sm text-red-500 mt-1">{signupErrors.username}</p>}
          </div>

          <div>
            <Label htmlFor="signup-password">Password</Label>
            <div className="relative mt-1">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 opacity-60" />
              <Input
                id="signup-password"
                type={showSignupPassword ? "text" : "password"}
                value={getSignUpForm.password}
                onChange={e => setSignUpForm({ ...getSignUpForm, password: e.target.value }) }
                className={`pl-9 pr-9 ${signupErrors.password ? "border-red-500" : ""}`}
                />
    
              <button
                type="button"
                aria-label={showSignupPassword ? "Hide password" : "Show password"}
                onClick={() => setShowSignupPassword((v) => !v)}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-md hover:bg-accent"
              >
                {showSignupPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {signupErrors.password && <p className="relative text-sm text-red-500 mt-1">{signupErrors.password}</p>}
          </div>

          <div>
            <Label htmlFor="signup-confirm">Confirm password</Label>
            <div className="relative mt-1">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 opacity-60" />
              <Input
                id="signup-confirm"
                type={showSignupConfirm ? "text" : "password"}
                value={getSignUpForm.confirmpassword}
                onChange={e => setSignUpForm({ ...getSignUpForm, confirmpassword: e.target.value })}
                className={`pl-9 pr-9 ${signupErrors.confirmpassword ? "border-red-500" : ""}`}
                />
                
              <button
                type="button"
                aria-label={showSignupConfirm ? "Hide password" : "Show password"}
                onClick={() => setShowSignupConfirm((v) => !v)}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-md hover:bg-accent"
              >
                {showSignupConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {signupErrors.confirmpassword && <p className="relative text-sm text-red-500 mt-1">{signupErrors.confirmpassword}</p>}
          </div>

          <label className="flex items-center gap-2 text-sm">
            <Checkbox id="terms"  checked={getTerms} onCheckedChange={(checked) => setTerms(!!checked)}/>
            <span>
              I agree to the <a className="underline underline-offset-4" href="#">Terms</a> &{" "}
              <a className={`underline underline-offset-4`} href="#">Privacy</a>
            </span>
          </label>
          {signupErrors.terms && <p className="relative text-sm text-red-500 mt-1">{signupErrors.terms}</p>}

          <Button type="submit" className="w-full cursor-pointer">
            Create account
          </Button>

          <p className="text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <button
              type="button"
              onClick={() => setTab("login")}
              className="underline underline-offset-4"
            >
              Log in
            </button>
          </p>
          
        </form>
      </TabsContent>
    </Tabs>
  );
}
