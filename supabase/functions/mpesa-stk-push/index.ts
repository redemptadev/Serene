import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function normalizePhone(value: string) {
  const digits = value.replace(/\D/g, "");
  if (digits.startsWith("0")) return `254${digits.slice(1)}`;
  if (digits.startsWith("254")) return digits;
  if (digits.startsWith("7") || digits.startsWith("1")) return `254${digits}`;
  return digits;
}

function kenyaTimestamp() {
  const kenyaTime = new Date(Date.now() + 3 * 60 * 60 * 1000);
  return kenyaTime.toISOString().replace(/\D/g, "").slice(0, 14);
}

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (request.method !== "POST") {
    return json({ error: "Only POST is supported." }, 405);
  }

  try {
    const { bookingId, phone, amount } = await request.json();
    const shortcode = Deno.env.get("MPESA_SHORTCODE");
    const passkey = Deno.env.get("MPESA_PASSKEY");
    const consumerKey = Deno.env.get("MPESA_CONSUMER_KEY");
    const consumerSecret = Deno.env.get("MPESA_CONSUMER_SECRET");
    const callbackUrl = Deno.env.get("MPESA_CALLBACK_URL");
    const environment = Deno.env.get("MPESA_ENVIRONMENT") || "sandbox";

    const normalizedPhone = normalizePhone(String(phone || ""));
    const numericAmount = Number(amount);

    if (!bookingId || !normalizedPhone || !Number.isFinite(numericAmount) || numericAmount <= 0) {
      return json({ error: "bookingId, phone, and amount are required." }, 400);
    }

    if (!/^254[17]\d{8}$/.test(normalizedPhone)) {
      return json({ error: "Enter a valid Kenyan M-Pesa phone number." }, 400);
    }

    if (!shortcode || !passkey || !consumerKey || !consumerSecret || !callbackUrl) {
      return json({ error: "M-Pesa Edge Function secrets are not configured." }, 500);
    }

    const baseUrl = environment === "production"
      ? "https://api.safaricom.co.ke"
      : "https://sandbox.safaricom.co.ke";
    const auth = btoa(`${consumerKey}:${consumerSecret}`);
    const tokenResponse = await fetch(`${baseUrl}/oauth/v1/generate?grant_type=client_credentials`, {
      headers: { Authorization: `Basic ${auth}` },
    });
    const token = await tokenResponse.json();
    if (!tokenResponse.ok || !token.access_token) {
      return json({ error: "Unable to authenticate with M-Pesa.", details: token }, 502);
    }

    const timestamp = kenyaTimestamp();
    const password = btoa(`${shortcode}${passkey}${timestamp}`);
    const response = await fetch(`${baseUrl}/mpesa/stkpush/v1/processrequest`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token.access_token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        BusinessShortCode: shortcode,
        Password: password,
        Timestamp: timestamp,
        TransactionType: "CustomerPayBillOnline",
        Amount: Math.max(1, Math.round(numericAmount)),
        PartyA: normalizedPhone,
        PartyB: shortcode,
        PhoneNumber: normalizedPhone,
        CallBackURL: callbackUrl,
        AccountReference: `CH-${String(bookingId).slice(0, 20)}`,
        TransactionDesc: "Find My BnB Kilifi booking deposit",
      }),
    });
    const result = await response.json();

    if (!response.ok || result.ResponseCode !== "0") {
      return json({ error: "M-Pesa rejected the STK request.", details: result }, 502);
    }

    return json({ bookingId, ...result });
  } catch (error) {
    return json({ error: error instanceof Error ? error.message : "Unable to start M-Pesa payment." }, 500);
  }
});
