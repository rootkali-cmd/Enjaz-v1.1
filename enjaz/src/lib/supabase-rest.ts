import { logger } from "./logger";

type QueryPrimitive = string | number | boolean | null | Date;
type WhereValue =
  | QueryPrimitive
  | {
      not?: QueryPrimitive;
      gte?: QueryPrimitive;
      startsWith?: string;
    };

type QueryWhere = Record<string, WhereValue>;

function serializeValue(value: QueryPrimitive) {
  if (value instanceof Date) return value.toISOString();
  if (typeof value === "boolean") return value ? "true" : "false";
  return value === null ? "null" : String(value);
}

export function getSupabaseApiConfig() {
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY || "";

  if (!url || !key) {
    throw new Error("Supabase API credentials are missing");
  }

  return {
    baseUrl: `${url.replace(/\/$/, "")}/rest/v1`,
    apiKey: key,
  };
}

export function buildSupabaseWhereParams(where?: QueryWhere) {
  const params = new URLSearchParams();

  if (!where) return params;

  for (const [field, raw] of Object.entries(where)) {
    if (raw && typeof raw === "object" && !(raw instanceof Date)) {
      if ("not" in raw) {
        params.set(field, `neq.${serializeValue(raw.not ?? null)}`);
        continue;
      }

      if ("gte" in raw) {
        params.set(field, `gte.${serializeValue(raw.gte ?? null)}`);
        continue;
      }

      if ("startsWith" in raw && raw.startsWith) {
        params.set(field, `like.${raw.startsWith}%`);
        continue;
      }
    }

    params.set(field, raw === null ? "is.null" : `eq.${serializeValue(raw as QueryPrimitive)}`);
  }

  return params;
}

function parseCount(header: string | null) {
  if (!header) return 0;
  const match = header.match(/\/(\d+)$/);
  return match ? Number(match[1]) : 0;
}

function serializeBody(input: any): any {
  if (input instanceof Date) return input.toISOString();
  if (Array.isArray(input)) return input.map(serializeBody);
  if (!input || typeof input !== "object") return input;

  const output: Record<string, any> = {};
  for (const [key, value] of Object.entries(input)) {
    output[key] = serializeBody(value);
  }
  return output;
}

export async function supabaseRestRequest<T = any>(
  table: string,
  {
    method = "GET",
    query,
    body,
    prefer,
    head = false,
  }: {
    method?: "GET" | "POST" | "PATCH" | "DELETE" | "HEAD";
    query?: URLSearchParams;
    body?: any;
    prefer?: string[];
    head?: boolean;
  } = {}
): Promise<{ data: T; count: number }> {
  const { baseUrl, apiKey } = getSupabaseApiConfig();
  const url = new URL(`${baseUrl}/${table}`);

  if (query) {
    for (const [key, value] of query.entries()) {
      url.searchParams.append(key, value);
    }
  }

  const headers: Record<string, string> = {
    apikey: apiKey,
    Authorization: `Bearer ${apiKey}`,
  };

  if (!head) {
    headers["Content-Type"] = "application/json";
  }

  if (prefer?.length) {
    headers.Prefer = prefer.join(",");
  }

  // Create a timeout promise
  const timeoutMs = 10000; // 10 seconds
  const timeoutPromise = new Promise<never>((_, reject) => {
    setTimeout(() => reject(new Error(`Request timeout after ${timeoutMs}ms`)), timeoutMs);
  });

  const fetchPromise = fetch(url.toString(), {
    method: head ? "HEAD" : method,
    headers,
    body: body === undefined || head ? undefined : JSON.stringify(serializeBody(body)),
    cache: "no-store",
  });

  let response: Response;
  try {
    response = await Promise.race([fetchPromise, timeoutPromise]);
  } catch (err) {
    if (err instanceof Error && err.message.startsWith("Request timeout")) {
      logger.error("Supabase REST request timeout", { table, method });
      throw new Error(`Supabase API request timeout: ${err.message}`);
    }
    throw err;
  }

  if (!response.ok) {
    const text = await response.text();
    logger.error("Supabase REST request failed", {
      table,
      method,
      status: response.status,
      body: text,
    });
    throw new Error(`Supabase API request failed (${response.status}): ${text}`);
  }

  if (head) {
    return {
      data: null as T,
      count: parseCount(response.headers.get("content-range")),
    };
  }

  const text = await response.text();
  const data = text ? JSON.parse(text) : null;

  return {
    data: data as T,
    count: parseCount(response.headers.get("content-range")),
  };
}
