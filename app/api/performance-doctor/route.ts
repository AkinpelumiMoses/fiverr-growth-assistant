import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const maxDuration = 60;

const SYSTEM = `You are MILE Gig Performance Doctor, an evidence-led analyst for freelancers. Use only supplied seller-entered snapshots. Never claim access to Fiverr private algorithms, ranking factors, search volume, live analytics or competitor data. Never invent benchmarks. Separate observed facts from possible causes (hypotheses) and recommended experiments. Diagnose impressions (visibility), clicks/impressions (CTR), orders/clicks (click-to-order conversion), and revenue/order value. Be cautious with small samples and sparse dates. Do not infer causation. Return: Executive diagnosis; What the data says; Likely funnel bottlenecks with evidence; Possible causes clearly labelled hypotheses; Three prioritised experiments with exact action and metric to watch; What to track next. If evidence is insufficient, say so.`;

export async function POST(request: Request) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return NextResponse.json({ error: "AI is not configured yet." }, { status: 503 });
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return NextResponse.json({ error: "Please sign in again." }, { status: 401 });
    const body = await request.json() as { gigId?: string; periodDays?: number; context?: string };
    const periodDays = Number(body.periodDays ?? 30);
    if (![30, 60, 90].includes(periodDays)) return NextResponse.json({ error: "Choose 30, 60 or 90 days." }, { status: 400 });
    const cutoff = new Date();
    cutoff.setUTCDate(cutoff.getUTCDate() - periodDays);
    let query = supabase.from("performance_entries").select("period_start,impressions,clicks,orders,revenue,currency,gig_id").eq("user_id", user.id).gte("period_start", cutoff.toISOString().slice(0,10)).order("period_start", { ascending: true }).limit(120);
    if (body.gigId) {
      const { data: gig } = await supabase.from("gigs").select("id").eq("id", body.gigId).eq("user_id", user.id).maybeSingle();
      if (!gig) return NextResponse.json({ error: "That saved service was not found." }, { status: 404 });
      query = query.eq("gig_id", body.gigId);
    }
    const { data, error } = await query;
    if (error) return NextResponse.json({ error: "Could not load your performance snapshots." }, { status: 500 });
    if (!data?.length) return NextResponse.json({ error: "No saved snapshots found for this service and period. Add your Fiverr figures in Performance Tracking first." }, { status: 422 });
    const rows = data.map(r => ({ date:r.period_start, impressions:Number(r.impressions||0), clicks:Number(r.clicks||0), orders:Number(r.orders||0), revenue:Number(r.revenue||0), currency:r.currency }));
    const totals = rows.reduce((a,r)=>({impressions:a.impressions+r.impressions,clicks:a.clicks+r.clicks,orders:a.orders+r.orders}),{impressions:0,clicks:0,orders:0});
    const ctr = totals.impressions ? Number((totals.clicks/totals.impressions*100).toFixed(2)) : null;
    const conversion = totals.clicks ? Number((totals.orders/totals.clicks*100).toFixed(2)) : null;
    const revenue = rows.reduce((a,r)=>{a[r.currency]=(a[r.currency]||0)+r.revenue;return a;},{} as Record<string,number>);
    const prompt = `Review these seller-entered snapshots for the last ${periodDays} days. Totals: ${JSON.stringify(totals)}. CTR: ${ctr===null?"not available":ctr+"%"}. Click-to-order conversion: ${conversion===null?"not available":conversion+"%"}. Revenue by currency (do not combine currencies): ${JSON.stringify(revenue)}. Context: ${typeof body.context==="string"?body.context.slice(0,700):"Not provided"}. Snapshots: ${JSON.stringify(rows)}. Records are user-entered and may be incomplete or overlapping; do not describe them as verified Fiverr data or unique lifetime totals.`;
    const models=["gemini-3.8-flash","gemini-3.6-flash","gemini-3.5-flash-lite"];
    let answer="";
    for(const model of models){
      try{
        const response=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,{method:"POST",headers:{"Content-Type":"application/json","x-goog-api-key":apiKey},body:JSON.stringify({systemInstruction:{parts:[{text:SYSTEM}]},contents:[{role:"user",parts:[{text:prompt}]}],generationConfig:{maxOutputTokens:1800,temperature:.25}}),signal:AbortSignal.timeout(18000)});
        const payload=await response.json().catch(()=>({}));
        if(response.ok){answer=(payload?.candidates?.[0]?.content?.parts??[]).map((p:{text?:string})=>p.text??"").join("\n\n").trim();if(answer)break;}
        if(![408,429,500,502,503,504].includes(response.status))break;
      }catch{}
    }
    if(!answer)return NextResponse.json({error:"The Performance Doctor is temporarily unavailable. Please try again shortly."},{status:503});
    return NextResponse.json({answer,summary:{snapshots:rows.length,...totals,ctr,conversion,revenue,from:cutoff.toISOString().slice(0,10)}});
  } catch(error) {
    console.error("Performance Doctor error:",error);
    return NextResponse.json({error:"Something went wrong while reviewing your performance."},{status:500});
  }
}