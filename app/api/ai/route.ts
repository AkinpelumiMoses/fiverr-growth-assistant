import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const maxDuration = 60;

type RequestBody = {
  mode?: "gig-analysis" | "coach";
  gigId?: string;
  gig?: { title?: string; description?: string; tags?: string; category?: string; price?: string; currency?: string };
  message?: string;
  history?: { role: "user" | "assistant"; content: string }[];
  attachments?: { path: string; name: string; mimeType: string; size: number }[];
  conversationId?: string;
};

const SYSTEM_BASE = `You are MILE Growth Coach, a practical and honest coach for independent freelancers working across marketplaces, direct clients and their own businesses.
Give clear, specific, commercially useful advice in plain English. Be supportive but candid.
Never promise rankings, impressions, orders, revenue or first-page placement. Never claim access to Fiverr's private algorithm, live search volume, seller analytics or private competitor data.
Clearly distinguish observed facts from hypotheses. Do not invent metrics, keyword volumes, competitor information or Fiverr rules.
Prioritise actions the seller can actually take. Avoid generic motivational filler. Use short headings and concise bullet points.`;

export async function POST(request: Request) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: "AI is not configured yet. Add GEMINI_API_KEY to the Vercel environment variables." }, { status: 503 });
    }

    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: "Your session has expired. Please sign in again." }, { status: 401 });
    }

    const body = (await request.json()) as RequestBody;
    if (body.mode === "coach" && (typeof body.conversationId !== "string" || !body.conversationId)) return NextResponse.json({ error: "Start a conversation before sending a message." }, { status: 400 });
    if (body.mode !== "gig-analysis" && body.mode !== "coach") {
      return NextResponse.json({ error: "Choose a valid AI action." }, { status: 400 });
    }

    const [{ data: profile }, { data: gigs }, { data: performance }, { data: growthTasks }] = await Promise.all([
      supabase.from("profiles").select("display_name,fiverr_username,seller_level,primary_niche,website_url,bio,skills,experience_years,work_platforms,upwork_profile_url,linkedin_url,other_work_url,services_offered,looking_for,preferred_project_types,collaboration_interests,availability_status,onboarding_completed").eq("id", user.id).maybeSingle(),
      supabase.from("gigs").select("id,title,description,tags,category,starting_price,currency,status").eq("user_id", user.id).order("created_at", { ascending: false }).limit(10),
      supabase.from("performance_entries").select("period_start,impressions,clicks,orders,revenue,currency,gig_id").eq("user_id", user.id).order("period_start", { ascending: false }).limit(30),
      supabase.from("growth_tasks").select("title,description,category,priority,status,due_date").eq("user_id", user.id).order("created_at", { ascending: false }).limit(30),
    ]);

    const sellerContext = {
      profile: profile ?? {},
      savedGigs: gigs ?? [],
      recentPerformanceSnapshots: performance ?? [],
      growthPlanTasks: growthTasks ?? [],
    };

    let taskPrompt = "";
    let analysisReportGigId: string | null = null;
    let multimodalInput: { type: string; text?: string; data?: string; mime_type?: string }[] | null = null;
    if (body.mode === "gig-analysis") {
      const gigId = typeof body.gigId === "string" ? body.gigId : "";
      const savedGig = (gigs ?? []).find((item) => item.id === gigId);
      const submitted = body.gig && typeof body.gig === "object" ? body.gig : {};
      const title = typeof submitted.title === "string" ? submitted.title.trim().slice(0, 180) : savedGig?.title ?? "";
      const description = typeof submitted.description === "string" ? submitted.description.trim().slice(0, 6000) : savedGig?.description ?? "";
      const tags = typeof submitted.tags === "string" ? submitted.tags.slice(0, 600) : (savedGig?.tags ?? []).join(", ");
      const category = typeof submitted.category === "string" ? submitted.category.trim().slice(0, 120) : savedGig?.category ?? "";
      const price = typeof submitted.price === "string" ? submitted.price.trim().slice(0, 30) : savedGig?.starting_price == null ? "" : String(savedGig.starting_price);
      const currency = typeof submitted.currency === "string" ? submitted.currency.trim().slice(0, 8) : savedGig?.currency ?? "USD";
      if (!title || !description) {
        return NextResponse.json({ error: "Add a gig title and description before requesting an AI review." }, { status: 400 });
      }
      if (gigId && !savedGig) {
        return NextResponse.json({ error: "That saved gig could not be found in your account. Choose it again or clear the selection to review manually." }, { status: 404 });
      }
      analysisReportGigId = savedGig?.id ?? null;
      const reviewGig = {
        title, description, tags,
        category: savedGig?.category ?? null, starting_price: savedGig?.starting_price ?? null,
        currency: savedGig?.currency ?? null, status: savedGig?.status ?? "manual review",
      };
      taskPrompt = `Review this seller's Fiverr gig. Analyse buyer clarity, offer positioning, specificity, description structure, trust signals, deliverables, tag relevance, category fit, entry-price context and likely buyer objections. Assess price only in relation to the stated scope and deliverables; do not call a price cheap, expensive or competitive without adequate context. Do not infer ranking or search-volume data. Give: (1) concise overall diagnosis, (2) strengths, (3) priority issues with reasons, (4) a suggested improved title, (5) a rewritten description only if the existing description gives enough information—do not invent credentials or deliverables, (6) tag ideas labelled as hypotheses to validate, (7) three practical next actions, ordered by impact and effort, and (8) a short visual/portfolio checklist the seller should self-check (do not claim to have seen their gig image). If information is missing, say exactly what is missing.\n\nGig data:\n${JSON.stringify(reviewGig)}`;
    } else {
      const message = typeof body.message === "string" ? body.message.trim().slice(0, 2000) : "";
      if (!message && (!Array.isArray(body.attachments) || body.attachments.length === 0)) return NextResponse.json({ error: "Write a message or attach a file for your growth coach to review." }, { status: 400 });
      const attachmentItems = Array.isArray(body.attachments) ? body.attachments.slice(0, 5) : [];
      const { data: conversation, error: conversationError } = await supabase
        .from("ai_conversations")
        .select("id,title")
        .eq("id", body.conversationId!)
        .eq("user_id", user.id)
        .maybeSingle();
      if (conversationError || !conversation) return NextResponse.json({ error: "This conversation could not be found." }, { status: 404 });
      const { data: savedMessages, error: savedMessagesError } = await supabase
        .from("ai_messages")
        .select("role,content")
        .eq("conversation_id", conversation.id)
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(12);
      if (savedMessagesError) return NextResponse.json({ error: "Could not load the saved conversation context. Please try again." }, { status: 500 });
      const history = (savedMessages ?? []).reverse().map((item) => ({
        role: item.role === "assistant" ? "assistant" : "user",
        content: typeof item.content === "string" ? item.content.slice(0, 1500) : "",
      })).filter((item) => item.content);
      const allowedMime = new Set(["application/pdf","text/plain","text/markdown","text/csv","application/json","image/jpeg","image/png","image/webp","image/gif","audio/webm","audio/mp4","audio/ogg","audio/mpeg","audio/wav"]);
      const inputParts: { type: string; text?: string; data?: string; mime_type?: string }[] = [{
        type: "text",
        text: `You are coaching this specific freelancer, not giving generic advice. Use their profile, services, work platforms, saved gigs, actual performance snapshots and Growth Plan tasks when relevant. Make it clear which observations come from their supplied data and which are hypotheses. If their profile or data is incomplete, do not fill gaps with assumptions; ask one focused question when the missing information changes the advice. Diagnose performance carefully: low impressions may relate to relevance, demand, competition or indexing; impressions without clicks may suggest title/thumbnail/positioning issues; clicks without orders may suggest offer, price, trust or conversion friction. Treat these as hypotheses, not facts about Fiverr's algorithm. When useful, end with no more than three prioritised actions, each with a concrete first step. Avoid recommending tasks they have already completed. Do not claim to have changed their Growth Plan or saved a task unless an explicit action has done so.

Seller context:
${JSON.stringify(sellerContext)}

Recent conversation:
${JSON.stringify(history)}

Latest seller question:
${message}`
      }];
      let totalAttachmentBytes = 0;
      for (const attachment of attachmentItems) {
        if (!attachment || typeof attachment.path !== "string" || !attachment.path.startsWith(`${user.id}/`) || !allowedMime.has(attachment.mimeType) || !Number.isFinite(attachment.size) || attachment.size <= 0 || attachment.size > 10 * 1024 * 1024) {
          return NextResponse.json({ error: "One of the attachments is invalid or too large." }, { status: 400 });
        }
        totalAttachmentBytes += attachment.size;
        if (totalAttachmentBytes > 12 * 1024 * 1024) return NextResponse.json({ error: "The combined attachments are too large. Please send fewer or smaller files." }, { status: 413 });
        const { data: file, error: downloadError } = await supabase.storage.from("ai-attachments").download(attachment.path);
        if (downloadError || !file) return NextResponse.json({ error: "An attachment could not be accessed. Please upload it again." }, { status: 400 });
        const bytes = Buffer.from(await file.arrayBuffer());
        const isAudio = attachment.mimeType.startsWith("audio/");
        inputParts.push({
          type: isAudio ? "audio" : attachment.mimeType.startsWith("image/") ? "image" : attachment.mimeType === "application/pdf" ? "document" : "text",
          ...(isAudio || attachment.mimeType === "application/pdf" || attachment.mimeType.startsWith("image/") ? { data: bytes.toString("base64"), mime_type: attachment.mimeType } : { text: `Attached file: ${attachment.name}\\n\\n${bytes.toString("utf8").slice(0, 30000)}` }),
        });
      }
      multimodalInput = inputParts;
      taskPrompt = inputParts[0].text ?? "";
      const userMessage = message || "Please review the attached files.";
    }

    // Use the stable generateContent REST shape for text and multimodal requests.
    const parts: { text?: string; inline_data?: { mime_type: string; data: string } }[] = [{ text: taskPrompt }];
    for (const item of (multimodalInput ?? []).slice(1)) {
      if (item.data && item.mime_type) parts.push({ inline_data: { mime_type: item.mime_type, data: item.data } });
      else if (item.text) parts.push({ text: item.text });
    }

    // Retry transient Gemini overloads/timeouts on other currently supported stable models.
    const modelFallbacks = ["gemini-3.8-flash", "gemini-3.6-flash", "gemini-3.5-flash-lite"];
    let payload: any = {};
    let response: Response | null = null;
    let lastFailure = "The AI providers did not return a response.";
    for (const model of modelFallbacks) {
      try {
        const attempt = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: SYSTEM_BASE }] },
            contents: [{ role: "user", parts }],
            generationConfig: { maxOutputTokens: body.mode === "gig-analysis" ? 1800 : 1200 },
          }),
          signal: AbortSignal.timeout(16000),
        });
        const attemptPayload = await attempt.json().catch(() => ({}));
        if (attempt.ok) {
          response = attempt;
          payload = attemptPayload;
          break;
        }
        lastFailure = attemptPayload?.error?.message || `Gemini ${model} returned HTTP ${attempt.status}.`;
        console.error("Gemini model attempt failed:", { model, status: attempt.status, detail: lastFailure });
        if (![408, 429, 500, 502, 503, 504].includes(attempt.status)) {
          return NextResponse.json({ error: "The AI service rejected this request.", detail: lastFailure }, { status: 502 });
        }
      } catch (attemptError) {
        lastFailure = attemptError instanceof Error ? attemptError.message : "Gemini request timed out.";
        console.error("Gemini model attempt timed out:", { model, detail: lastFailure });
      }
    }
    if (!response) {
      return NextResponse.json({
        error: "The AI service is temporarily busy. Your message is still here—please try again shortly.",
        detail: lastFailure,
      }, { status: 503 });
    }

    const answer = (payload?.candidates?.[0]?.content?.parts ?? []).map((part: { text?: string }) => part.text ?? "").join("\n\n").trim();
    if (!answer) {
      console.error("Gemini returned no text output:", payload);
      return NextResponse.json({ error: "The AI returned an empty response. Please try sending your message again." }, { status: 502 });
    }
    if (body.mode === "gig-analysis" && analysisReportGigId) {
      const { error: saveError } = await supabase.from("analysis_reports").insert({
        user_id: user.id,
        gig_id: analysisReportGigId,
        report_type: "gig_audit",
        findings: { text: answer },
        recommendations: [],
      });
      if (saveError) console.error("Could not save AI gig report:", saveError.message);
    }

    if (body.mode === "coach") {
      const conversationId = body.conversationId as string;
      const userMessage = typeof body.message === "string" && body.message.trim() ? body.message.trim().slice(0, 2000) : "Please review the attached files.";
      const attachmentItems = Array.isArray(body.attachments) ? body.attachments.slice(0, 5) : [];
      const { error: messageSaveError } = await supabase.from("ai_messages").insert({
        conversation_id: conversationId,
        user_id: user.id,
        role: "user",
        content: userMessage,
        attachments: attachmentItems.map((item) => ({ name: item.name, mimeType: item.mimeType, size: item.size, path: item.path })),
      });
      if (messageSaveError) {
        console.error("Could not save user message:", messageSaveError.message);
        return NextResponse.json({ error: "The coach replied, but your message could not be saved. Please retry.", detail: messageSaveError.message }, { status: 500 });
      }
      const { error: assistantSaveError } = await supabase.from("ai_messages").insert({
        conversation_id: conversationId,
        user_id: user.id,
        role: "assistant",
        content: answer,
        attachments: [],
      });
      if (assistantSaveError) {
        console.error("Could not save AI response:", assistantSaveError.message);
        return NextResponse.json({ error: "The coach replied, but the response could not be saved. Please retry.", detail: assistantSaveError.message }, { status: 500 });
      }
      await supabase.from("ai_conversations").update({ updated_at: new Date().toISOString() }).eq("id", conversationId).eq("user_id", user.id);
    }
    return NextResponse.json({ answer });
  } catch (error) {
    console.error("AI route error:", error);
    return NextResponse.json({ error: "Something went wrong while contacting the AI service. Please try again." }, { status: 500 });
  }
}
