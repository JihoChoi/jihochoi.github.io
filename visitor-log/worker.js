import { loginPage, dashboardPage, htmlResponse, DASHBOARD_LIMIT } from "./views.js";

const ALLOWED_ORIGIN = "https://jihochoi.github.io";

const RETENTION_DAYS = 30;
const RETENTION_SECONDS = RETENTION_DAYS * 24 * 60 * 60;

const MAX_TIMESTAMP = 9_999_999_999_999;

// Dashboard
const SESSION_MAX_AGE = 12 * 60 * 60; // 12 hours
const SESSION_COOKIE = "visitor_dashboard_session";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // Normalize trailing slash
    const path =
      url.pathname.replace(/\/+$/, "") || "/";

    // ------------------------------------------------------------
    // CORS preflight
    // ------------------------------------------------------------
    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: corsHeaders(),
      });
    }

    // ------------------------------------------------------------
    // POST /collect
    // ------------------------------------------------------------
    if (path === "/collect") {
      if (request.method !== "POST") {
        return jsonResponse(
          { error: "Method not allowed" },
          405
        );
      }

      const origin = request.headers.get("Origin");

      if (origin !== ALLOWED_ORIGIN) {
        return jsonResponse(
          { error: "Forbidden" },
          403
        );
      }

      const now = Date.now();

      const log = {
        // Time
        timestamp: new Date(now).toISOString(),

        // IP / location
        ip:
          request.headers.get("CF-Connecting-IP") ||
          null,

        country:
          request.cf?.country || null,

        continent:
          request.cf?.continent || null,

        region:
          request.cf?.region || null,

        regionCode:
          request.cf?.regionCode || null,

        city:
          request.cf?.city || null,

        postalCode:
          request.cf?.postalCode || null,

        timezone:
          request.cf?.timezone || null,

        latitude:
          request.cf?.latitude || null,

        longitude:
          request.cf?.longitude || null,

        // ISP
        asn:
          request.cf?.asn || null,

        asOrganization:
          request.cf?.asOrganization || null,

        // HTTP
        userAgent:
          request.headers.get("User-Agent") ||
          null,

        acceptLanguage:
          request.headers.get("Accept-Language") ||
          null,

        referer:
          request.headers.get("Referer") ||
          null,

        secChUa:
          request.headers.get("Sec-CH-UA") ||
          null,

        secChUaPlatform:
          request.headers.get("Sec-CH-UA-Platform") ||
          null,

        secChUaMobile:
          request.headers.get("Sec-CH-UA-Mobile") ||
          null,

        // Connection
        httpProtocol:
          request.cf?.httpProtocol || null,

        tlsVersion:
          request.cf?.tlsVersion || null,

        colo:
          request.cf?.colo || null,

        clientTcpRtt:
          request.cf?.clientTcpRtt ?? null,

        clientQuicRtt:
          request.cf?.clientQuicRtt ?? null,

        cfRay:
          request.headers.get("CF-Ray") ||
          null,
      };

      const reverseTimestamp =
        String(
          MAX_TIMESTAMP - now
        ).padStart(13, "0");

      const key =
        `log:${reverseTimestamp}:${crypto.randomUUID()}`;

      try {
        await env.VISITOR_LOGS.put(
          key,
          JSON.stringify(log),
          {
            expirationTtl: RETENTION_SECONDS,
          }
        );
      } catch (error) {
        console.error(
          "KV write failed:",
          error
        );

        return jsonResponse(
          {
            error:
              "Logging temporarily unavailable",
          },
          503
        );
      }

      return new Response(null, {
        status: 204,
        headers: {
          ...corsHeaders(),
          "Cache-Control": "no-store",
        },
      });
    }

    // ------------------------------------------------------------
    // GET /logs
    // Existing JSON API
    // ------------------------------------------------------------
    if (path === "/logs") {
      if (request.method !== "GET") {
        return jsonResponse(
          { error: "Method not allowed" },
          405
        );
      }

      const authorization =
        request.headers.get("Authorization");

      if (
        !env.ADMIN_TOKEN ||
        authorization !==
          `Bearer ${env.ADMIN_TOKEN}`
      ) {
        return htmlResponse(
          "Private endpoint",
          "Authentication required.",
          401,
          {
            "WWW-Authenticate": "Bearer",
          }
        );
      }

      let limit = Number.parseInt(
        url.searchParams.get("limit") || "100",
        10
      );

      if (!Number.isFinite(limit)) {
        limit = 100;
      }

      limit = Math.max(
        1,
        Math.min(limit, 200)
      );

      const cursor =
        url.searchParams.get("cursor") ||
        undefined;

      const result =
        await env.VISITOR_LOGS.list({
          prefix: "log:",
          limit,
          cursor,
        });

      const logs =
        await loadLogs(
          env,
          result.keys
        );

      return jsonResponse({
        logs,
        count: logs.length,
        nextCursor:
          result.list_complete
            ? null
            : result.cursor,
      });
    }

    // ------------------------------------------------------------
    // POST /dashboard/login
    // ------------------------------------------------------------
    if (
      path === "/dashboard/login" &&
      request.method === "POST"
    ) {
      if (!isSameOrigin(request)) {
        return htmlResponse(
          "Forbidden",
          "Invalid request origin.",
          403
        );
      }

      const form =
        await request.formData();

      const suppliedToken =
        String(form.get("token") || "");

      const valid =
        await secureTokenEqual(
          suppliedToken,
          env.ADMIN_TOKEN || ""
        );

      if (!valid) {
        return loginPage(
          "Invalid admin token."
        );
      }

      const session =
        await createSession(
          env.ADMIN_TOKEN
        );

      return redirectResponse(
        "/dashboard",
        {
          "Set-Cookie":
            `${SESSION_COOKIE}=${session}; ` +
            `Path=/dashboard; ` +
            `Max-Age=${SESSION_MAX_AGE}; ` +
            `HttpOnly; Secure; SameSite=Strict`,
        }
      );
    }

    // ------------------------------------------------------------
    // POST /dashboard/logout
    // ------------------------------------------------------------
    if (
      path === "/dashboard/logout" &&
      request.method === "POST"
    ) {
      if (!isSameOrigin(request)) {
        return htmlResponse(
          "Forbidden",
          "Invalid request origin.",
          403
        );
      }

      return redirectResponse(
        "/dashboard",
        {
          "Set-Cookie":
            `${SESSION_COOKIE}=; ` +
            `Path=/dashboard; ` +
            `Max-Age=0; ` +
            `HttpOnly; Secure; SameSite=Strict`,
        }
      );
    }

    // ------------------------------------------------------------
    // GET /dashboard
    // ------------------------------------------------------------
    if (path === "/dashboard") {
      if (request.method !== "GET") {
        return htmlResponse(
          "Method not allowed",
          "This endpoint only accepts GET requests.",
          405
        );
      }

      const authenticated =
        await isDashboardAuthenticated(
          request,
          env.ADMIN_TOKEN
        );

      if (!authenticated) {
        return loginPage();
      }

      const result =
        await env.VISITOR_LOGS.list({
          prefix: "log:",
          limit: DASHBOARD_LIMIT,
        });

      const logs =
        await loadLogs(
          env,
          result.keys
        );

      return dashboardPage(logs);
    }

    // ------------------------------------------------------------
    // /
    // ------------------------------------------------------------
    if (path === "/") {
      return htmlResponse(
        "Service",
        "Running normally.",
        200
      );
    }

    return htmlResponse(
      "404",
      "Page not found.",
      404
    );
  },
};


// ============================================================================
// KV
// ============================================================================

async function loadLogs(
  env,
  keys
) {
  const logs =
    await Promise.all(
      keys.map(async ({ name }) => {
        const value =
          await env.VISITOR_LOGS.get(name);

        if (!value) {
          return null;
        }

        try {
          return JSON.parse(value);
        } catch {
          return null;
        }
      })
    );

  return logs.filter(Boolean);
}


// ============================================================================
// Dashboard authentication
// ============================================================================

async function createSession(secret) {
  const expires =
    Math.floor(Date.now() / 1000) +
    SESSION_MAX_AGE;

  const signature =
    await hmacHex(
      secret,
      `visitor-dashboard:${expires}`
    );

  return `${expires}.${signature}`;
}


async function verifySession(
  value,
  secret
) {
  if (!value || !secret) {
    return false;
  }

  const parts =
    value.split(".");

  if (parts.length !== 2) {
    return false;
  }

  const expires =
    Number(parts[0]);

  const signature =
    parts[1];

  if (
    !Number.isFinite(expires) ||
    expires <
      Math.floor(Date.now() / 1000)
  ) {
    return false;
  }

  const expected =
    await hmacHex(
      secret,
      `visitor-dashboard:${expires}`
    );

  return safeEqual(
    signature,
    expected
  );
}


async function isDashboardAuthenticated(
  request,
  secret
) {
  const cookies =
    parseCookies(
      request.headers.get("Cookie") || ""
    );

  return verifySession(
    cookies[SESSION_COOKIE],
    secret
  );
}


async function hmacHex(
  secret,
  value
) {
  const encoder =
    new TextEncoder();

  const key =
    await crypto.subtle.importKey(
      "raw",
      encoder.encode(secret),
      {
        name: "HMAC",
        hash: "SHA-256",
      },
      false,
      ["sign"]
    );

  const signature =
    await crypto.subtle.sign(
      "HMAC",
      key,
      encoder.encode(value)
    );

  return bytesToHex(
    new Uint8Array(signature)
  );
}


async function sha256Hex(value) {
  const data =
    new TextEncoder().encode(value);

  const hash =
    await crypto.subtle.digest(
      "SHA-256",
      data
    );

  return bytesToHex(
    new Uint8Array(hash)
  );
}


async function secureTokenEqual(
  a,
  b
) {
  const [ha, hb] =
    await Promise.all([
      sha256Hex(a),
      sha256Hex(b),
    ]);

  return safeEqual(
    ha,
    hb
  );
}


function safeEqual(a, b) {
  if (
    typeof a !== "string" ||
    typeof b !== "string" ||
    a.length !== b.length
  ) {
    return false;
  }

  let diff = 0;

  for (
    let i = 0;
    i < a.length;
    i++
  ) {
    diff |=
      a.charCodeAt(i) ^
      b.charCodeAt(i);
  }

  return diff === 0;
}


function bytesToHex(bytes) {
  return Array.from(bytes)
    .map((b) =>
      b
        .toString(16)
        .padStart(2, "0")
    )
    .join("");
}


function parseCookies(header) {
  const result = {};

  for (
    const pair of header.split(";")
  ) {
    const index =
      pair.indexOf("=");

    if (index === -1) {
      continue;
    }

    const key =
      pair
        .slice(0, index)
        .trim();

    const value =
      pair
        .slice(index + 1)
        .trim();

    try {
      result[key] =
        decodeURIComponent(value);
    } catch {
      result[key] = value;
    }
  }

  return result;
}


function isSameOrigin(request) {
  const requestOrigin =
    new URL(request.url).origin;

  const origin =
    request.headers.get("Origin");

  // Normal case: browser sends a real Origin.
  if (origin && origin !== "null") {
    return origin === requestOrigin;
  }

  // Fallback: Origin absent or "null"
  // (some browsers / referrer policies).
  // Verify via Referer instead.
  const referer =
    request.headers.get("Referer");

  if (referer) {
    try {
      return (
        new URL(referer).origin ===
        requestOrigin
      );
    } catch {
      return false;
    }
  }

  return false;
}


// ============================================================================
// Generic helpers
// ============================================================================

function corsHeaders() {
  return {
    "Access-Control-Allow-Origin":
      ALLOWED_ORIGIN,

    "Access-Control-Allow-Methods":
      "POST, OPTIONS",

    "Access-Control-Allow-Headers":
      "Content-Type",

    "Vary": "Origin",
  };
}


function jsonResponse(
  data,
  status = 200
) {
  return new Response(
    JSON.stringify(data, null, 2),
    {
      status,
      headers: {
        "Content-Type":
          "application/json; charset=utf-8",

        "Cache-Control":
          "no-store",
      },
    }
  );
}


function redirectResponse(
  location,
  extraHeaders = {}
) {
  return new Response(null, {
    status: 303,
    headers: {
      Location: location,
      "Cache-Control": "no-store",
      ...extraHeaders,
    },
  });
}
