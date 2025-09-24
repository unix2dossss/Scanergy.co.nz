'use client';

//import { useState } from 'react';
import { ArrowLeft, Check, ChevronRight, Image as ImageIcon, Pencil } from 'lucide-react';
import Link from "next/link"
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { handleSignOut } from "@/app/auth/handleSignOut"
//import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';

export default function Page() {
  return (
    <div className="min-h-dvh bg-background flex flex-col">
      <header className="sticky top-0 z-20 bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b">
        <div className="max-w-md mx-auto w-full px-4 py-3 flex items-center gap-2">
          <Link href="/capture" passHref>
            <Button variant="ghost" size="icon" className="shrink-0">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <h1 className="text-lg font-semibold tracking-tight">Extraction</h1>
          <div className="ml-auto flex items-center gap-2">
              <Button variant="outline" size="sm" className="inline-flex cursor-pointer" onClick={handleSignOut}>
                Sign Out
              </Button>
            <Link href="/submit" passHref>
              <Button size="sm" className="inline-flex">
                Next
                <ChevronRight className="ml-1.5 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-md mx-auto w-full px-4 pb-4 pt-4 space-y-4">
        <Card>
          <CardHeader className="py-3">
            <CardTitle className="text-base">Label Preview</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="relative aspect-[4/3] w-full rounded-xl border bg-muted grid place-items-center overflow-hidden">
              <ImageIcon className="h-10 w-10 opacity-50" />
            </div>
            <div className="mt-3 flex items-center justify-between">
              <span className="text-xs text-muted-foreground">
                Make sure text is clear before confirming.
              </span>
              <Button variant="outline" size="sm" className="gap-1.5">
                <Pencil className="h-4 w-4" />
                Replace
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Extracted Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="brand">Brand</Label>
                <Badge variant="secondary" className="text-[10px] px-2 py-0.5">92% confidence</Badge>
              </div>
              <Input
                id="brand"
                placeholder="e.g. Samsung"
                defaultValue="Samsung"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="model">Model</Label>
                <Badge variant="secondary" className="text-[10px] px-2 py-0.5">88% confidence</Badge>
              </div>
              <Input
                id="model"
                placeholder="e.g. RT29K5035"
                defaultValue="RT29K5035"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>Category</Label>
                <Badge variant="secondary" className="text-[10px] px-2 py-0.5">78% confidence</Badge>
              </div>
              <Select defaultValue="refrigerator">
                <SelectTrigger>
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

            <Separator />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="voltage">Voltage</Label>
                  <Badge variant="outline" className="text-[10px] px-2 py-0.5">±5%</Badge>
                </div>
                <div className="relative">
                  <Input
                    id="voltage"
                    type="number"
                    inputMode="numeric"
                    placeholder="e.g. 230"
                    defaultValue={230}
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                    V
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="wattage">Wattage</Label>
                  <Badge variant="outline" className="text-[10px] px-2 py-0.5">auto</Badge>
                </div>
                <div className="relative">
                  <Input
                    id="wattage"
                    type="number"
                    inputMode="numeric"
                    placeholder="e.g. 150"
                    defaultValue={150}
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                    W
                  </span>
                </div>
              </div>

              <div className="space-y-2 sm:col-span-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="amps">Amps</Label>
                  <Badge variant="outline" className="text-[10px] px-2 py-0.5">derived</Badge>
                </div>
                <div className="relative">
                  <Input
                    id="amps"
                    type="number"
                    inputMode="numeric"
                    placeholder="e.g. 0.65"
                    defaultValue={0.65}
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                    A
                  </span>
                </div>
              </div>
            </div>
          </CardContent>

          <CardFooter className="pt-0">
            <div className="text-xs text-muted-foreground">
              Review the fields above. You can edit anything before submitting.
            </div>
          </CardFooter>
        </Card>
      </main>

      {/* I think its better to have this in the submit screen not extract screen */}
      {/* <footer className="fixed bottom-0 left-0 right-0 z-30 border-t bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="max-w-md mx-auto w-full px-4 py-3">
          <div className="flex items-center gap-2">
            <Button variant="outline" className="flex-1">Discard</Button>
            <Button className="flex-[1.2]">
              Submit &amp; Sync
            </Button>
          </div>
          <div className="mt-2 flex sm:hidden gap-2">
            <Button variant="outline" className="flex-1">Previous</Button>
            <Button className="flex-1">
              Next <ChevronRight className="ml-1.5 h-4 w-4" />
            </Button>
          </div>
        </div>
      </footer> */}
    </div>
  );
}
