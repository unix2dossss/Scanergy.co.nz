'use client';

import { ArrowLeft, Pencil } from 'lucide-react';

import { Button } from '@/components/ui/button';
import Link from "next/link"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Checkbox } from '@/components/ui/checkbox';
import ThemeToggle from "@/components/ui/ThemeToggle";

export default function SubmitPage() {
  return (
    <div className="min-h-dvh bg-background flex flex-col">
      <header className="sticky top-0 z-20 bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b">
        <div className="max-w-md mx-auto w-full px-4 py-3 flex items-center gap-2">
          <Link href="/extract" passHref>
            <Button variant="ghost" size="icon" className="shrink-0">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <h1 className="text-lg font-semibold tracking-tight">Submit</h1>
          <div className="ml-auto flex items-center gap-2">
            {/* Dark mode toggle placed here, same positioning convention as Capture/Extraction */}
            <ThemeToggle />
            <Badge variant="outline" className="text-xs px-2">Status</Badge>
          </div>
        </div>
      </header>

      <main className="max-w-md mx-auto w-full px-4 pt-4 pb-4 space-y-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Review Details</CardTitle>
          </CardHeader>

          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="brand">Brand</Label>
                </div>
                <Input id="brand" defaultValue="Samsung" />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="model">Model</Label>
                </div>
                <Input id="model" defaultValue="RT29K5035" />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>Category</Label>
                </div>
                <Select defaultValue="refrigerator">
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="refrigerator">Refrigerator</SelectItem>
                    <SelectItem value="washing-machine">Washing Machine</SelectItem>
                    <SelectItem value="dryer">Dryer</SelectItem>
                    <SelectItem value="dishwasher">Dishwasher</SelectItem>
                    <SelectItem value="microwave">Microwave</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="voltage">Voltage</Label>
                </div>
                <div className="relative">
                  <Input id="voltage" type="number" defaultValue={230} />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                    V
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="wattage">Wattage</Label>
                </div>
                <div className="relative">
                  <Input id="wattage" type="number" defaultValue={150} />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                    W
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="amps">Amps</Label>
                </div>
                <div className="relative">
                  <Input id="amps" type="number" defaultValue={0.65} />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                    A
                  </span>
                </div>
              </div>
            </div>
          </CardContent>

          <CardFooter className="pt-0">
            <Button variant="outline" size="sm" className="gap-1.5">
              <Pencil className="h-4 w-4" />
              Edit Details
            </Button>
          </CardFooter>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Preflight Checks</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="flex items-center gap-2">
              <Checkbox checked />
              All required fields present
            </div>
            <div className="flex items-center gap-2">
              <Checkbox checked />
              Image attached
            </div>
            <div className="flex items-center gap-2">
              <Checkbox checked />
              Network available
            </div>
            <Separator />
            <div className="text-xs text-muted-foreground">
              No duplicate model detected
            </div>
          </CardContent>
        </Card>
      </main>

      <footer className="fixed bottom-0 left-0 right-0 z-30 border-t bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="max-w-md mx-auto w-full px-4 py-3">
          <div className="flex items-center gap-2">
            <Button variant="outline" className="flex-1">Discard</Button>
            <Button className="flex-[1.2]">Submit &amp; Sync</Button>
          </div>
        </div>
      </footer>
    </div>
  );
}
