"use server";

async function post(path, body) {
  try {
    const res = await fetch(`${process.env.BACKLINK}${path}`, {
      method: "POST",
      headers: {
        "x-api-key": process.env.API_KEY,
        "office-id": process.env.OFFICE,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
      cache: "no-store",
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      console.error(path, json);
      return { ok: false };
    }
    return { ok: true, data: json.data };
  } catch (e) {
    console.error(path, e);
    return { ok: false };
  }
}

export async function negotiateAction(payload) {
  const r = await post("/public/negotiate", payload);
  return r.ok ? { ok: true, ...r.data } : { ok: false }; // { status, price, round }
}

export async function enquiryAction(payload) {
  const r = await post("/public/enquiry", payload);
  return { success: r.ok, id: r.data?._id };
}

export async function contactAction(payload) {
  const r = await post("/public/contact-us", payload);
  return { success: r.ok };
}