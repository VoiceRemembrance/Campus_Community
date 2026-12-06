import * as SecureStore from "expo-secure-store";

const configuredApiUrl = process.env.EXPO_PUBLIC_API_URL?.trim().replace(/\/+$/, "");
if (!configuredApiUrl) throw new Error("EXPO_PUBLIC_API_URL must be configured");
// Accept either the API origin or its versioned base, but keep exactly one prefix.
const API_ORIGIN = configuredApiUrl.replace(/(?:\/api\/v1)+$/i, "");
const API_BASE_URL = `${API_ORIGIN}/api/v1`;

const ACCESS_TOKEN_KEY = "access_token";
const REFRESH_TOKEN_KEY = "refresh_token";
type ApiResponse<T> = { success: boolean; message?: string; data: T };
export type AuthUser = { id: string; name: string; email: string; role: "STUDENT" | "ADMIN" };
export type Club = { id: string; name: string; description: string; category: string; imageUrl: string | null; memberCount: number; isJoined: boolean; joinedAt?: string };
export type Paged<T> = { items: T[]; pagination: { page: number; limit: number; total: number; hasMore: boolean } };
export type CampusEvent = { id:string; title:string; description:string; venue:string; startsAt:string; endsAt:string|null; capacity:number|null; registrationCount:number; isRegistered:boolean; cancelled:boolean };
export type Announcement = {id:string;title:string;body:string;category:string;publishedAt:string|null;createdAt:string;updatedAt:string;author:{id:string;name:string}};
export type AcademicResource={id:string;title:string;description:string|null;category:string;fileUrl:string;mimeType:string;createdAt:string;uploader:{id:string;name:string}};
export type Discussion={id:string;title:string;body:string;createdAt:string;updatedAt:string;author:{id:string;name:string;avatarUrl:string|null};_count:{comments:number}};
export type Comment={id:string;discussionId:string;authorId:string;body:string;createdAt:string;author:{id:string;name:string;avatarUrl:string|null}};
export type Bookmark={id:string;contentType:"CLUB"|"EVENT"|"ANNOUNCEMENT"|"RESOURCE"|"DISCUSSION";contentId:string;createdAt:string;content:Record<string,unknown>|null};
export type CampusNotification={id:string;type:"ANNOUNCEMENT"|"EVENT"|"CLUB"|"SYSTEM";title:string;body:string;isRead:boolean;createdAt:string};
type Tokens = { accessToken: string; refreshToken: string };
type AuthResult = Tokens & { user: AuthUser };
let refreshInFlight: Promise<string | null> | null = null;

async function saveTokens(tokens: Tokens) {
  await SecureStore.setItemAsync(ACCESS_TOKEN_KEY, tokens.accessToken);
  await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, tokens.refreshToken);
}
async function clearTokens() {
  await SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY);
  await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);
}
async function rawRequest<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, { ...options, headers: { "Content-Type": "application/json", ...options.headers } });
  const contentType = response.headers.get("content-type")?.toLowerCase() ?? "";
  const body = await response.text();
  let result: ApiResponse<T> | undefined;
  if (contentType.includes("application/json") || contentType.includes("+json")) {
    try { result = JSON.parse(body) as ApiResponse<T>; } catch { /* handled as a non-JSON response below */ }
  }

  if (!response.ok) {
    const jsonMessage = result && typeof result.message === "string" ? result.message : "";
    const textMessage = body.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ")
      .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ")
      .replace(/<[^>]*>/g, " ").replace(/&nbsp;|&#160;/gi, " ")
      .replace(/&amp;/gi, "&").replace(/\s+/g, " ").trim().slice(0, 240);
    const detail = jsonMessage || textMessage || response.statusText || "Request failed";
    throw Object.assign(new Error(`Request failed (HTTP ${response.status}): ${detail}`), { status: response.status });
  }

  if (!result || typeof result !== "object") {
    throw Object.assign(new Error(`The API returned an invalid response (HTTP ${response.status}).`), { status: response.status });
  }
  if (!result.success) {
    throw Object.assign(new Error(result.message || `Request failed (HTTP ${response.status}).`), { status: response.status });
  }
  return result.data;
}
async function refreshAccessToken(): Promise<string | null> {
  if (!refreshInFlight) refreshInFlight = (async () => {
    const refreshToken = await SecureStore.getItemAsync(REFRESH_TOKEN_KEY);
    if (!refreshToken) return null;
    try {
      const tokens = await rawRequest<Tokens>("/auth/refresh", { method: "POST", body: JSON.stringify({ refreshToken }) });
      await saveTokens(tokens);
      return tokens.accessToken;
    } catch {
      await clearTokens();
      return null;
    }
  })().finally(() => { refreshInFlight = null; });
  return refreshInFlight;
}
async function authenticatedRequest<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  let accessToken = await SecureStore.getItemAsync(ACCESS_TOKEN_KEY);
  if (!accessToken) accessToken = await refreshAccessToken();
  if (!accessToken) throw new Error("Your session has expired. Please sign in again.");
  const send = (token: string) => rawRequest<T>(endpoint, { ...options, headers: { ...options.headers, Authorization: `Bearer ${token}` } });
  try { return await send(accessToken); }
  catch (error) {
    if ((error as { status?: number }).status !== 401) throw error;
    accessToken = await refreshAccessToken();
    if (!accessToken) throw new Error("Your session has expired. Please sign in again.");
    return send(accessToken);
  }
}

export async function register(name: string, email: string, password: string): Promise<AuthUser> {
  const result = await rawRequest<AuthResult>("/auth/register", { method: "POST", body: JSON.stringify({ name, email, password }) });
  await saveTokens(result); return result.user;
}
export async function login(email: string, password: string): Promise<AuthUser> {
  const result = await rawRequest<AuthResult>("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) });
  await saveTokens(result); return result.user;
}
export async function restoreSession(): Promise<AuthUser | null> {
  if (!(await SecureStore.getItemAsync(ACCESS_TOKEN_KEY)) && !(await SecureStore.getItemAsync(REFRESH_TOKEN_KEY))) return null;
  try { return await authenticatedRequest<AuthUser>("/auth/me"); }
  catch { await clearTokens(); return null; }
}
export async function getProfile(): Promise<AuthUser> { return authenticatedRequest<AuthUser>("/auth/me"); }
export async function getClubs(params: { page?: number; limit?: number; search?: string; category?: string } = {}): Promise<Paged<Club>> {
  const query = new URLSearchParams(Object.entries(params).filter(([, value]) => value !== undefined).map(([key, value]) => [key, String(value)]));
  return authenticatedRequest<Paged<Club>>(`/clubs${query.size ? `?${query.toString()}` : ""}`);
}
export async function getClub(id: string): Promise<Club> { return authenticatedRequest<Club>(`/clubs/${encodeURIComponent(id)}`); }
export async function joinClub(id: string): Promise<{ memberCount: number }> { return authenticatedRequest(`/clubs/${encodeURIComponent(id)}/join`, { method: "POST" }); }
export async function leaveClub(id: string): Promise<{ memberCount: number }> { return authenticatedRequest(`/clubs/${encodeURIComponent(id)}/join`, { method: "DELETE" }); }
export async function getMyClubs(params: { page?: number; limit?: number } = {}): Promise<Paged<Club>> {
  const query = new URLSearchParams(Object.entries(params).map(([key, value]) => [key, String(value)]));
  return authenticatedRequest<Paged<Club>>(`/users/me/clubs${query.size ? `?${query.toString()}` : ""}`);
}
export async function getEvents(params: { page?:number; limit?:number; search?:string; period?:"upcoming"|"past"|"all" } = {}): Promise<Paged<CampusEvent>> {
  const query=new URLSearchParams(Object.entries(params).filter(([,v])=>v!==undefined).map(([k,v])=>[k,String(v)]));
  return authenticatedRequest<Paged<CampusEvent>>(`/events${query.size?`?${query.toString()}`:""}`);
}
export async function getMyEvents(params: { page?:number; limit?:number; search?:string; period?:"upcoming"|"past"|"all" } = {}): Promise<Paged<CampusEvent>> {
  const query=new URLSearchParams(Object.entries(params).filter(([,v])=>v!==undefined).map(([k,v])=>[k,String(v)]));
  return authenticatedRequest<Paged<CampusEvent>>(`/users/me/events${query.size?`?${query.toString()}`:""}`);
}
export async function getEvent(id:string):Promise<CampusEvent>{return authenticatedRequest<CampusEvent>(`/events/${encodeURIComponent(id)}`);}
export async function registerEvent(id:string):Promise<void>{await authenticatedRequest(`/events/${encodeURIComponent(id)}/register`,{method:"POST"});}
export async function cancelEventRegistration(id:string):Promise<void>{await authenticatedRequest(`/events/${encodeURIComponent(id)}/register`,{method:"DELETE"});}
export async function getAnnouncements(params:{page?:number;limit?:number;search?:string;category?:string}={}):Promise<Paged<Announcement>>{const query=new URLSearchParams(Object.entries(params).filter(([,v])=>v!==undefined).map(([k,v])=>[k,String(v)]));return authenticatedRequest<Paged<Announcement>>(`/announcements${query.size?`?${query.toString()}`:""}`);}
export async function getAnnouncement(id:string):Promise<Announcement>{return authenticatedRequest<Announcement>(`/announcements/${encodeURIComponent(id)}`);}
export async function getResources(params:{page?:number;limit?:number;search?:string;category?:string}={}):Promise<Paged<AcademicResource>>{const query=new URLSearchParams(Object.entries(params).filter(([,v])=>v!==undefined).map(([k,v])=>[k,String(v)]));return authenticatedRequest<Paged<AcademicResource>>(`/resources${query.size?`?${query.toString()}`:""}`);}
export async function getResource(id:string):Promise<AcademicResource>{return authenticatedRequest<AcademicResource>(`/resources/${encodeURIComponent(id)}`);}
export async function getDiscussions(params:{page?:number;limit?:number;search?:string}={}):Promise<Paged<Discussion>>{const q=new URLSearchParams(Object.entries(params).filter(([,v])=>v!==undefined).map(([k,v])=>[k,String(v)]));return authenticatedRequest<Paged<Discussion>>(`/discussions${q.size?`?${q.toString()}`:""}`);}
export async function createDiscussion(data:{title:string;body:string}):Promise<Discussion>{return authenticatedRequest<Discussion>("/discussions",{method:"POST",body:JSON.stringify(data)});}
export async function getDiscussion(id:string):Promise<Discussion>{return authenticatedRequest<Discussion>(`/discussions/${encodeURIComponent(id)}`);}
export async function updateDiscussion(id:string,data:Partial<{title:string;body:string}>):Promise<Discussion>{return authenticatedRequest<Discussion>(`/discussions/${encodeURIComponent(id)}`,{method:"PATCH",body:JSON.stringify(data)});}
export async function deleteDiscussion(id:string):Promise<void>{await authenticatedRequest(`/discussions/${encodeURIComponent(id)}`,{method:"DELETE"});}
export async function getComments(id:string,params:{page?:number;limit?:number}={}):Promise<Paged<Comment>>{const q=new URLSearchParams(Object.entries(params).map(([k,v])=>[k,String(v)]));return authenticatedRequest<Paged<Comment>>(`/discussions/${encodeURIComponent(id)}/comments?${q}`);}
export async function createComment(id:string,body:string):Promise<Comment>{return authenticatedRequest<Comment>(`/discussions/${encodeURIComponent(id)}/comments`,{method:"POST",body:JSON.stringify({body})});}
export async function updateComment(id:string,body:string):Promise<Comment>{return authenticatedRequest<Comment>(`/comments/${encodeURIComponent(id)}`,{method:"PATCH",body:JSON.stringify({body})});}
export async function deleteComment(id:string):Promise<void>{await authenticatedRequest(`/comments/${encodeURIComponent(id)}`,{method:"DELETE"});}
export async function getBookmarks(contentType?:Bookmark["contentType"]):Promise<Bookmark[]>{const q=contentType?`?contentType=${contentType}`:"";return authenticatedRequest<Bookmark[]>(`/bookmarks${q}`);}
export async function addBookmark(contentType:Bookmark["contentType"],contentId:string):Promise<Bookmark>{return authenticatedRequest<Bookmark>("/bookmarks",{method:"POST",body:JSON.stringify({contentType,contentId})});}
export async function removeBookmark(id:string):Promise<void>{await authenticatedRequest(`/bookmarks/${encodeURIComponent(id)}`,{method:"DELETE"});}
export async function getNotifications(params:{page?:number;limit?:number}={}):Promise<Paged<CampusNotification>&{unreadCount:number}>{const q=new URLSearchParams(Object.entries(params).map(([k,v])=>[k,String(v)]));return authenticatedRequest(`/notifications?${q}`);}
export async function getUnreadNotificationCount():Promise<number>{const r=await authenticatedRequest<{count:number}>("/notifications/unread-count");return r.count;}
export async function markNotificationRead(id:string):Promise<void>{await authenticatedRequest(`/notifications/${encodeURIComponent(id)}/read`,{method:"PATCH"});}
export async function markAllNotificationsRead():Promise<void>{await authenticatedRequest("/notifications/read-all",{method:"PATCH"});}
export async function deleteNotification(id:string):Promise<void>{await authenticatedRequest(`/notifications/${encodeURIComponent(id)}`,{method:"DELETE"});}
export async function requestPasswordReset(email: string): Promise<void> {
  await rawRequest<void>("/auth/forgot-password", { method: "POST", body: JSON.stringify({ email }) });
}
export async function resetPassword(token: string, password: string): Promise<void> {
  await rawRequest<void>("/auth/reset-password", { method: "POST", body: JSON.stringify({ token, password }) });
}
export async function logout(): Promise<void> {
  const refreshToken = await SecureStore.getItemAsync(REFRESH_TOKEN_KEY);
  try { if (refreshToken) await authenticatedRequest("/auth/logout", { method: "POST", body: JSON.stringify({ refreshToken }) }); }
  finally { await clearTokens(); }
}
