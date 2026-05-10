import type {
  BrandVoice,
  Business,
  BusinessInboxItem,
  Contact,
  ContactMessage,
  CustomerReply,
  Generation,
  Payment,
  Subscription,
  Task,
  Usage,
  User,
  WhatsAppAutomation,
} from "@prisma/client";
import { buildSupabaseWhereParams, supabaseRestRequest } from "@/lib/supabase-rest";

type QueryOptions = {
  where?: Record<string, any>;
  include?: Record<string, any>;
  orderBy?: Record<string, "asc" | "desc">;
  take?: number;
  skip?: number;
};

type ModelMap = {
  user: User;
  business: Business;
  generation: Generation;
  subscription: Subscription;
  usage: Usage;
  contact: Contact;
  task: Task;
  brandVoice: BrandVoice;
  customerReply: CustomerReply;
  payment: Payment;
  contactMessage: ContactMessage;
  businessInboxItem: BusinessInboxItem;
  whatsAppAutomation: WhatsAppAutomation;
};

const TABLES: Record<string, string> = {
  user: "User",
  business: "Business",
  generation: "Generation",
  subscription: "Subscription",
  usage: "Usage",
  contact: "Contact",
  task: "Task",
  brandVoice: "BrandVoice",
  customerReply: "CustomerReply",
  payment: "Payment",
  contactMessage: "ContactMessage",
  businessInboxItem: "BusinessInboxItem",
  whatsAppAutomation: "WhatsAppAutomation",
};

async function fetchRows<T>(table: string, options: QueryOptions = {}) {
  const query = buildSupabaseWhereParams(options.where);

  query.set("select", "*");

  if (options.orderBy) {
    const [field, direction] = Object.entries(options.orderBy)[0];
    query.set("order", `${field}.${direction}`);
  }

  if (typeof options.take === "number") {
    query.set("limit", String(options.take));
  }

  if (typeof options.skip === "number") {
    query.set("offset", String(options.skip));
  }

  const { data } = await supabaseRestRequest<T[]>(table, { query });
  return Array.isArray(data) ? data : [];
}

function projectSelectedFields(row: any, select?: Record<string, boolean>) {
  if (!row || !select) return row;

  const projected: Record<string, any> = {};
  for (const [key, enabled] of Object.entries(select)) {
    if (enabled) projected[key] = row[key];
  }
  return projected;
}

async function attachUserIncludes<T extends Record<string, any>>(rows: T[], include?: Record<string, any>) {
  if (!include || rows.length === 0) return rows;

  if (include.subscription) {
    const userIds = rows.map((row) => row.id).filter(Boolean);
    const subscriptions = await fetchRows<Subscription>(TABLES.subscription, { where: {} });
    const subscriptionMap = new Map(
      subscriptions.filter((item) => userIds.includes(item.userId)).map((item) => [item.userId, item])
    );

    for (const row of rows) {
      (row as any).subscription = subscriptionMap.get(row.id) || null;
    }
  }

  if (include.businesses) {
    const userIds = rows.map((row) => row.id).filter(Boolean);
    const businesses = await fetchRows<Business>(TABLES.business, { where: {} });
    const relationConfig = include.businesses === true ? {} : include.businesses;

    for (const row of rows) {
      const matches = businesses.filter((item) => item.userId === row.id);
      (row as any).businesses = typeof relationConfig.take === "number" ? matches.slice(0, relationConfig.take) : matches;
    }
  }

  return rows;
}

async function attachBusinessRelation<T extends Record<string, any>>(rows: T[], relationKey: "business" | "user", include?: Record<string, any>) {
  if (!include?.[relationKey] || rows.length === 0) return rows;

  const foreignKey = relationKey === "business" ? "businessId" : "userId";
  const table = relationKey === "business" ? TABLES.business : TABLES.user;
  const ids = rows.map((row) => row[foreignKey]).filter(Boolean);
  if (ids.length === 0) return rows.map((row) => ({ ...row, [relationKey]: null })) as Array<T & Record<string, any>>;

  const related = await fetchRows<any>(table, { where: {} });
  const relationMap = new Map(related.filter((item) => ids.includes(item.id)).map((item) => [item.id, item]));
  const config = include[relationKey];
  const select = config && config !== true ? config.select : undefined;

  for (const row of rows) {
    const relatedRow = relationMap.get(row[foreignKey]) || null;
    (row as any)[relationKey] = projectSelectedFields(relatedRow, select);
  }

  return rows;
}

async function attachIncludes<K extends keyof ModelMap>(
  model: K,
  rows: Array<ModelMap[K] & Record<string, any>>,
  include?: Record<string, any>
) {
  if (!include || rows.length === 0) return rows;

  if (model === "user") {
    return attachUserIncludes(rows, include);
  }

  if (["generation", "contact", "task", "brandVoice", "customerReply", "businessInboxItem", "whatsAppAutomation"].includes(model)) {
    return attachBusinessRelation(rows, "business", include);
  }

  if (model === "payment") {
    return attachBusinessRelation(rows, "user", include);
  }

  return rows;
}

async function findMany<K extends keyof ModelMap>(model: K, options: QueryOptions = {}) {
  const rows = await fetchRows<ModelMap[K]>(TABLES[model], options);
  return attachIncludes(model, rows, options.include);
}

async function findFirst<K extends keyof ModelMap>(model: K, options: QueryOptions = {}) {
  const rows = await findMany(model, { ...options, take: 1 });
  return rows[0] || null;
}

async function findUnique<K extends keyof ModelMap>(model: K, options: QueryOptions = {}) {
  const rows = await findMany(model, { ...options, take: 1 });
  return rows[0] || null;
}

async function count<K extends keyof ModelMap>(model: K, options: QueryOptions = {}) {
  const query = buildSupabaseWhereParams(options.where);
  query.set("select", "id");
  query.set("limit", "1");
  const { count: total } = await supabaseRestRequest(TABLES[model], {
    query,
    prefer: ["count=exact"],
    head: true,
  });
  return total;
}

async function create<K extends keyof ModelMap>(model: K, data: Record<string, any>) {
  const withId = { id: crypto.randomUUID(), ...data };
  const { data: created } = await supabaseRestRequest<ModelMap[K][]>(TABLES[model], {
    method: "POST",
    body: withId,
    prefer: ["return=representation"],
  });
  return Array.isArray(created) ? created[0] || null : created;
}

async function createMany<K extends keyof ModelMap>(model: K, data: Record<string, any>[]) {
  const withIds = data.map((d) => (d.id ? d : { id: crypto.randomUUID(), ...d }));
  await supabaseRestRequest(TABLES[model], {
    method: "POST",
    body: withIds,
    prefer: ["return=minimal"],
  });
  return { count: data.length };
}

async function update<K extends keyof ModelMap>(model: K, where: Record<string, any>, data: Record<string, any>) {
  const query = buildSupabaseWhereParams(where);
  query.set("select", "*");
  const { data: updated } = await supabaseRestRequest<ModelMap[K][]>(TABLES[model], {
    method: "PATCH",
    query,
    body: data,
    prefer: ["return=representation"],
  });
  return Array.isArray(updated) ? updated[0] || null : updated;
}

async function updateMany<K extends keyof ModelMap>(model: K, where: Record<string, any>, data: Record<string, any>) {
  const query = buildSupabaseWhereParams(where);
  query.set("select", "id");
  const { data: updated } = await supabaseRestRequest<Array<Pick<ModelMap[K], "id">>>(TABLES[model], {
    method: "PATCH",
    query,
    body: data,
    prefer: ["return=representation"],
  });
  return { count: Array.isArray(updated) ? updated.length : 0 };
}

async function deleteMany<K extends keyof ModelMap>(model: K, where: Record<string, any>) {
  const query = buildSupabaseWhereParams(where);
  query.set("select", "id");
  const { data: removed } = await supabaseRestRequest<Array<Pick<ModelMap[K], "id">>>(TABLES[model], {
    method: "DELETE",
    query,
    prefer: ["return=representation"],
  });
  return { count: Array.isArray(removed) ? removed.length : 0 };
}

async function upsert<K extends keyof ModelMap>(
  model: K,
  where: Record<string, any>,
  createData: Record<string, any>,
  updateData: Record<string, any>
) {
  const body = { id: createData.id || crypto.randomUUID(), ...createData, ...updateData };
  const query = new URLSearchParams();
  query.set("on_conflict", Object.keys(where).join(","));
  query.set("select", "*");
  const { data } = await supabaseRestRequest<ModelMap[K][]>(TABLES[model], {
    method: "POST",
    query,
    body,
    prefer: ["resolution=merge-duplicates", "return=representation"],
  });
  return Array.isArray(data) ? data[0] || null : data;
}

function modelDelegate<K extends keyof ModelMap>(model: K) {
  return {
    findUnique: ({ where, include }: QueryOptions) => findUnique(model, { where, include }),
    findFirst: ({ where, include, orderBy }: QueryOptions) => findFirst(model, { where, include, orderBy }),
    findMany: ({ where, include, orderBy, take, skip }: QueryOptions) => findMany(model, { where, include, orderBy, take, skip }),
    count: ({ where }: QueryOptions = {}) => count(model, { where }),
    create: ({ data }: { data: Record<string, any> }) => create(model, data),
    createMany: ({ data }: { data: Record<string, any>[] }) => createMany(model, data),
    update: ({ where, data }: { where: Record<string, any>; data: Record<string, any> }) => update(model, where, data),
    updateMany: ({ where, data }: { where: Record<string, any>; data: Record<string, any> }) => updateMany(model, where, data),
    deleteMany: ({ where }: { where: Record<string, any> }) => deleteMany(model, where),
    upsert: ({
      where,
      update: updateData,
      create: createData,
    }: {
      where: Record<string, any>;
      update: Record<string, any>;
      create: Record<string, any>;
    }) => upsert(model, where, createData, updateData),
  };
}

const prismaClient = {
  user: modelDelegate("user"),
  business: modelDelegate("business"),
  generation: modelDelegate("generation"),
  subscription: modelDelegate("subscription"),
  usage: modelDelegate("usage"),
  contact: modelDelegate("contact"),
  task: modelDelegate("task"),
  brandVoice: modelDelegate("brandVoice"),
  customerReply: modelDelegate("customerReply"),
  payment: modelDelegate("payment"),
  contactMessage: modelDelegate("contactMessage"),
  businessInboxItem: modelDelegate("businessInboxItem"),
  whatsAppAutomation: modelDelegate("whatsAppAutomation"),
  async $transaction(input: any) {
    if (typeof input === "function") {
      return input(prismaClient);
    }

    return Promise.all(input);
  },
};

export const prisma = prismaClient;
