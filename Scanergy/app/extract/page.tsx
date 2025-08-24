'use client';

import { useState } from 'react';
import { ArrowLeft, Check, ChevronRight, Image as ImageIcon, Pencil } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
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
          <Button variant="ghost" size="icon" className="shrink-0">
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-lg font-semibold tracking-tight">Extraction</h1>
          <div className="ml-auto flex items-center gap-2">
            <Button variant="outline" size="sm" className="hidden sm:inline-flex">
              Previous
            </Button>
            <Button size="sm" className="hidden sm:inline-flex">
              Next
              <ChevronRight className="ml-1.5 h-4 w-4" />
            </Button>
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
      </main>
    </div>
  );
}
