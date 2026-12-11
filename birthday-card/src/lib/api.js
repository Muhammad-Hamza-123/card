async function requestJson(url, options = {}) {
  const res = await fetch(url, {
    credentials: "same-origin",
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  let data;
  try {
    data = await res.json();
  } catch {
    data = null;
  }

  return { ok: res.ok, status: res.status, data };
}

export async function fetchCardGate(slug) {
  return requestJson(`/api/cards/${encodeURIComponent(slug)}`, {
    method: "GET",
  });
}

export async function verifyPasscodeStep(slug, word) {
  return requestJson(`/api/cards/${encodeURIComponent(slug)}/verify`, {
    method: "POST",
    body: JSON.stringify({ word }),
  });
}

export async function fetchStepHint(slug) {
  return requestJson(`/api/cards/${encodeURIComponent(slug)}/hint`, {
    method: "POST",
    body: JSON.stringify({}),
  });
}

export async function lockCardSession(slug) {
  return requestJson(`/api/cards/${encodeURIComponent(slug)}/lock`, {
    method: "POST",
    body: JSON.stringify({}),
  });
}

export async function createBirthdayCard(payload) {
  return requestJson("/api/cards", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
