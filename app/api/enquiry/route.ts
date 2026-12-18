import { NextResponse } from "next/server";
import { getBackendBaseUrl } from "@/lib/api/client";

const clientIpOf = (request: Request) => {
  const real = request.headers.get("x-real-ip")?.trim();
  if (real) return real;
  const chain = (request.headers.get("x-forwarded-for") || "").split(",").map((s) => s.trim()).filter(Boolean);
  return chain[chain.length - 1] || "";
};

export async function POST(request: Request) {
  try {
    const baseUrl = getBackendBaseUrl();
    if (!baseUrl) {
      return NextResponse.json(
        { status: false, message: "Backend URL is not configured on server." },
        { status: 500 }
      );
    }

    const body = await request.json();

    // Forward exact payload to backend: name, organizationName, phoneNumber, email, subject, type (+ optional topic, message, page)
    const backendRes = await fetch(`${baseUrl}/api/enquiry`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        // The visitor's IP for the backend's per-visitor limit (nginx sets x-real-ip;
        // otherwise the last x-forwarded-for entry, the one our proxy added)
        "x-client-ip": clientIpOf(request),
      },
      body: JSON.stringify(body),
    });

    const data = await backendRes.json().catch(() => null);

    return NextResponse.json(data ?? { status: backendRes.ok }, {
      status: backendRes.status,
    });
  } catch (error: any) {
    console.error("[api/enquiry] Failed to forward enquiry to backend:", error);
    return NextResponse.json(
      { status: false, message: error?.message || "Internal server error" },
      { status: 500 }
    );
  }
}
