import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isConfigured } from "@/lib/env";

export async function POST(request: NextRequest) {
  if (isConfigured()) await createClient().auth.signOut();
  return NextResponse.redirect(new URL("/", request.url), { status: 303 });
}
