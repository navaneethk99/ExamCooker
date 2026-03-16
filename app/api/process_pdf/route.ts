import { NextRequest, NextResponse } from "next/server";

const PROCESS_PDF_URL = process.env.MICROSERVICE_URL || process.env.NEXT_PUBLIC_MICROSERVICE_URL;

export async function POST(request: NextRequest) {
    const formData = await request.formData();

    if (!PROCESS_PDF_URL) {
        return NextResponse.json({
            error: "PDF processing service is not configured. Set MICROSERVICE_URL on the server.",
        }, { status: 500 });
    }

    const response = await fetch(`${PROCESS_PDF_URL.replace(/\/$/, "")}/process_pdf`, {
        method: "POST",
        body: formData,
    });

    const contentType = response.headers.get("content-type") || "";

    if (contentType.includes("application/json")) {
        const data = await response.json();
        return NextResponse.json(data, { status: response.status });
    }

    const text = await response.text();
    return new NextResponse(text, {
        status: response.status,
        headers: contentType ? { "content-type": contentType } : undefined,
    });
}
