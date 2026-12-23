/* =========================================================
   GitHub API Persistence & Auth Session Manager
   - Token held strictly inside closure (never on window)
   - UTF-8 safe Base64 encode/decode for Thai & emoji content
   - SHA concurrency check, asset upload, commit history & Pages build polling
   ========================================================= */
(function () {
  "use strict";

  const CFG = window.REPO_CONFIG || {
    owner: "somrakacer45511-ai",
    repo: "proflies",
    branch: "main",
    dataPath: "data/profile.json",
    allowedOwners: ["somrakacer45511-ai"],
  };

  const API = "https://api.github.com";
  const IDLE_KEY = "proflies_idle_mins";
  const PENDING_KEY = "proflies_pending_sync_v1";

  // Private closure state (never exposed globally)
  let activeToken = "";
  let sessionInfo = null;
  let currentSha = null;
  let idleTimer = null;
  let listeners = new Set();
  let writeWarning = false;

  function getIdleMinutes() {
    try {
      const m = parseInt(localStorage.getItem(IDLE_KEY) || "15", 10);
      return [5, 15, 30, 60].includes(m) ? m : 15;
    } catch (e) { return 15; }
  }

  function setIdleMinutes(mins) {
    const val = [5, 15, 30, 60].includes(Number(mins)) ? Number(mins) : 15;
    try { localStorage.setItem(IDLE_KEY, String(val)); } catch (e) {}
    resetIdleTimer();
    return val;
  }

  function emit(evt) {
    listeners.forEach((fn) => {
      try { fn(evt); } catch (e) {}
    });
  }

  function onSessionChange(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  function resetIdleTimer() {
    clearTimeout(idleTimer);
    if (!activeToken) return;
    const ms = getIdleMinutes() * 60 * 1000;
    idleTimer = setTimeout(() => {
      lockSession("idle");
    }, ms);
  }

  ["pointerdown", "keydown", "scroll"].forEach((ev) =>
    addEventListener(ev, () => { if (activeToken) resetIdleTimer(); }, { passive: true })
  );

  function lockSession(reason = "manual") {
    activeToken = "";
    sessionInfo = null;
    currentSha = null;
    writeWarning = false;
    clearTimeout(idleTimer);
    emit({ type: "locked", reason });
  }

  function signOutAndWipe() {
    window.Security.wipeVault();
    window.Security.clearDraft();
    try { sessionStorage.removeItem(PENDING_KEY); } catch (e) {}
    lockSession("signout");
  }

  /* ---------- UTF-8 Base64 ---------- */
  function utf8ToBase64(text) {
    const bytes = new TextEncoder().encode(text);
    let bin = "";
    const chunk = 0x8000;
    for (let i = 0; i < bytes.length; i += chunk) {
      bin += String.fromCharCode(...bytes.subarray(i, i + chunk));
    }
    return btoa(bin);
  }

  function base64ToUtf8(b64) {
    const clean = String(b64 || "").replace(/\s+/g, "");
    const bin = atob(clean);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }

  async function apiFetch(path, opts = {}, tokenOverride = null) {
    const tok = tokenOverride || activeToken;
    const headers = {
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      ...(opts.headers || {}),
    };
    if (tok) headers.Authorization = `Bearer ${tok}`;
    if (opts.body && !headers["Content-Type"]) headers["Content-Type"] = "application/json";

    const res = await fetch(`${API}${path}`, {
      ...opts,
      headers,
      cache: "no-store",
    });
    const text = await res.text();
    let json = null;
    try { json = text ? JSON.parse(text) : null; } catch (e) {}
    return { ok: res.ok, status: res.status, headers: res.headers, data: json, raw: text };
  }

  function parseWriteError(res, fallbackCode) {
    if (res.status === 401) {
      lockSession("expired");
      return new Error("BAD_CREDENTIALS");
    }
    if (res.status === 409) return new Error("SHA_CONFLICT");
    const msg = String(res.data?.message || "");
    if (res.status === 403 && /personal access token|resource not accessible|write|integration/i.test(msg)) {
      writeWarning = true;
      emit({ type: "write-denied", message: msg });
      return new Error("TOKEN_NO_CONTENTS_WRITE");
    }
    if (res.status === 403 || res.status === 404) {
      writeWarning = true;
      emit({ type: "write-denied", message: msg });
      return new Error("NO_WRITE_PERMISSION");
    }
    return new Error(msg || fallbackCode);
  }

  /* ---------- Auth & Owner Verification ---------- */
  async function loginWithToken(rawToken) {
    const tok = String(rawToken || "").trim();
    if (!tok || tok.length < 20) throw new Error("INVALID_TOKEN_FORMAT");

    const userRes = await apiFetch("/user", {}, tok);
    if (userRes.status === 401) throw new Error("BAD_CREDENTIALS");
    if (!userRes.ok || !userRes.data?.login) throw new Error(`GITHUB_ERROR_${userRes.status}`);

    const login = userRes.data.login;
    const allowed = (CFG.allowedOwners || [CFG.owner]).map((x) => x.toLowerCase());
    if (!allowed.includes(login.toLowerCase())) {
      const err = new Error("UNAUTHORIZED_OWNER");
      err.login = login;
      throw err;
    }

    const repoRes = await apiFetch(`/repos/${CFG.owner}/${CFG.repo}`, {}, tok);
    if (!repoRes.ok) throw new Error(`REPO_ACCESS_DENIED_${repoRes.status}`);
    if (!repoRes.data?.permissions?.push) throw new Error("NO_PUSH_PERMISSION");

    const scopesHeader = userRes.headers.get("x-oauth-scopes");
    if (scopesHeader !== null && !/(?:^|,\s*)(repo|public_repo)(?:,|$)/i.test(scopesHeader)) {
      throw new Error("NO_PUSH_PERMISSION");
    }
    const scopes = scopesHeader || "";
    const expiry = userRes.headers.get("github-authentication-token-expiration") || "";
    const broadClassicWarning = Boolean(scopes && /\b(repo|admin:|delete_repo|user)\b/.test(scopes));

    writeWarning = false;
    activeToken = tok;
    sessionInfo = {
      login,
      name: userRes.data.name || login,
      avatarUrl: userRes.data.avatar_url || "",
      ownerVerified: true,
      scopes,
      expiry,
      broadClassicWarning,
      loggedInAt: new Date().toISOString(),
    };
    resetIdleTimer();
    emit({ type: "unlocked", session: { ...sessionInfo } });
    return { ...sessionInfo };
  }

  async function changePin(newPin) {
    if (!activeToken || !sessionInfo) throw new Error("NOT_AUTHENTICATED");
    return window.Security.saveEncryptedVault(activeToken, newPin, sessionInfo);
  }

  /* ---------- Profile Read / Write ---------- */
  async function fetchLiveProfileFromApi() {
    const res = await apiFetch(
      `/repos/${CFG.owner}/${CFG.repo}/contents/${CFG.dataPath}?ref=${encodeURIComponent(CFG.branch)}`
    );
    if (res.status === 401) { lockSession("expired"); throw new Error("BAD_CREDENTIALS"); }
    if (res.status === 404) {
      currentSha = null;
      return { profile: window.Security.validateProfile(window.DEFAULT_PROFILE), sha: null };
    }
    if (!res.ok || !res.data?.content) throw new Error(`FETCH_FAILED_${res.status}`);
    currentSha = res.data.sha;
    const parsed = JSON.parse(base64ToUtf8(res.data.content));
    return { profile: window.Security.validateProfile(parsed), sha: currentSha };
  }

  async function commitProfile(profileObj, commitMsg, forceOverwrite = false) {
    if (!activeToken) throw new Error("NOT_AUTHENTICATED");
    const clean = window.Security.validateProfile({
      ...profileObj,
      updatedAt: new Date().toISOString(),
    });

    // Check current remote SHA to prevent silent overwrites
    const headCheck = await apiFetch(
      `/repos/${CFG.owner}/${CFG.repo}/contents/${CFG.dataPath}?ref=${encodeURIComponent(CFG.branch)}`
    );
    if (headCheck.status === 401) { lockSession("expired"); throw new Error("BAD_CREDENTIALS"); }
    if (!headCheck.ok && headCheck.status !== 404) throw new Error(`CHECK_FAILED_${headCheck.status}`);
    const remoteSha = headCheck.ok ? headCheck.data?.sha : null;
    if (!forceOverwrite && currentSha && remoteSha && remoteSha !== currentSha) {
      const err = new Error("SHA_CONFLICT");
      err.remoteSha = remoteSha;
      throw err;
    }

    const body = {
      message: (commitMsg || "Update profile data via Admin Studio").slice(0, 120),
      content: utf8ToBase64(JSON.stringify(clean, null, 2) + "\n"),
      branch: CFG.branch,
    };
    if (remoteSha) body.sha = remoteSha;

    const putRes = await apiFetch(`/repos/${CFG.owner}/${CFG.repo}/contents/${CFG.dataPath}`, {
      method: "PUT",
      body: JSON.stringify(body),
    });
    if (!putRes.ok) throw parseWriteError(putRes, `SAVE_FAILED_${putRes.status}`);

    writeWarning = false;
    currentSha = putRes.data?.content?.sha || null;
    window.Security.clearDraft();
    setPendingSync(clean);
    return {
      profile: clean,
      sha: currentSha,
      commitSha: putRes.data?.commit?.sha || "",
      commitUrl: putRes.data?.commit?.html_url || "",
    };
  }

  async function uploadImageAsset(file, prefix = "img", maxDim = 900) {
    if (!activeToken) throw new Error("NOT_AUTHENTICATED");
    const processed = await window.Security.processImageFile(file, maxDim);
    const safePrefix = String(prefix || "img").replace(/[^a-z0-9_-]/gi, "").toLowerCase() || "img";
    const relPath = `assets/img/${safePrefix}-${Date.now()}.${processed.ext}`;
    const res = await apiFetch(`/repos/${CFG.owner}/${CFG.repo}/contents/${relPath}`, {
      method: "PUT",
      body: JSON.stringify({
        message: `Upload ${safePrefix} image (${processed.width}x${processed.height}, EXIF stripped)`,
        content: processed.base64,
        branch: CFG.branch,
      }),
    });
    if (!res.ok) throw parseWriteError(res, `UPLOAD_FAILED_${res.status}`);
    writeWarning = false;
    return {
      path: relPath,
      previewDataUrl: processed.dataUrl,
      width: processed.width,
      height: processed.height,
      bytes: processed.approxBytes,
    };
  }

  async function uploadDataUrlAsset(dataUrl, prefix = "img") {
    if (!activeToken) throw new Error("NOT_AUTHENTICATED");
    const m = /^data:image\/(webp|png|jpeg);base64,([A-Za-z0-9+/=]+)$/i.exec(String(dataUrl || ""));
    if (!m) throw new Error("INVALID_IMAGE_DATA");
    const ext = m[1].toLowerCase() === "jpeg" ? "jpg" : m[1].toLowerCase();
    const safePrefix = String(prefix || "img").replace(/[^a-z0-9_-]/gi, "").toLowerCase() || "img";
    const relPath = `assets/img/${safePrefix}-${Date.now()}-${Math.floor(Math.random() * 1000)}.${ext}`;
    const res = await apiFetch(`/repos/${CFG.owner}/${CFG.repo}/contents/${relPath}`, {
      method: "PUT",
      body: JSON.stringify({
        message: `Upload ${safePrefix} image via Studio`,
        content: m[2],
        branch: CFG.branch,
      }),
    });
    if (!res.ok) throw parseWriteError(res, `UPLOAD_FAILED_${res.status}`);
    writeWarning = false;
    return { path: relPath, previewDataUrl: dataUrl };
  }

  /* ---------- Revisions & Pages Build Status ---------- */
  async function fetchCommitHistory(limit = 12) {
    if (!activeToken) throw new Error("NOT_AUTHENTICATED");
    const res = await apiFetch(
      `/repos/${CFG.owner}/${CFG.repo}/commits?path=${encodeURIComponent(CFG.dataPath)}&sha=${encodeURIComponent(CFG.branch)}&per_page=${limit}`
    );
    if (!res.ok || !Array.isArray(res.data)) throw new Error(`HISTORY_FAILED_${res.status}`);
    return res.data.map((c) => ({
      sha: c.sha,
      shortSha: c.sha.slice(0, 7),
      message: c.commit?.message || "",
      date: c.commit?.author?.date || "",
      author: c.commit?.author?.name || c.author?.login || "",
      url: c.html_url || "",
    }));
  }

  async function fetchProfileAtCommit(commitSha) {
    if (!activeToken) throw new Error("NOT_AUTHENTICATED");
    const res = await apiFetch(
      `/repos/${CFG.owner}/${CFG.repo}/contents/${CFG.dataPath}?ref=${encodeURIComponent(commitSha)}`
    );
    if (!res.ok || !res.data?.content) throw new Error(`REVISION_FAILED_${res.status}`);
    return window.Security.validateProfile(JSON.parse(base64ToUtf8(res.data.content)));
  }

  async function fetchPagesBuildStatus() {
    if (!activeToken) return null;
    const res = await apiFetch(`/repos/${CFG.owner}/${CFG.repo}/pages/builds/latest`);
    if (!res.ok) return null;
    return { status: res.data?.status || "", commit: res.data?.commit || "", updatedAt: res.data?.updated_at || "" };
  }

  /* ---------- Short-lived Pending Sync Cache (while GitHub Pages rebuilds) ---------- */
  function setPendingSync(profileObj) {
    try {
      sessionStorage.setItem(PENDING_KEY, JSON.stringify({
        savedAt: Date.now(),
        updatedAt: profileObj.updatedAt,
        profile: profileObj,
      }));
    } catch (e) {}
  }

  function getPendingSync(liveProfile) {
    try {
      const raw = JSON.parse(sessionStorage.getItem(PENDING_KEY) || "null");
      if (!raw || !raw.profile) return null;
      // Expire after 5 minutes or once live profile catches up
      if (Date.now() - raw.savedAt > 5 * 60 * 1000) {
        sessionStorage.removeItem(PENDING_KEY);
        return null;
      }
      if (liveProfile?.updatedAt && raw.updatedAt && liveProfile.updatedAt >= raw.updatedAt) {
        sessionStorage.removeItem(PENDING_KEY);
        return null;
      }
      return window.Security.validateProfile(raw.profile);
    } catch (e) { return null; }
  }

  window.GitHubSync = {
    isAuthenticated: () => Boolean(activeToken),
    getSessionInfo: () => (sessionInfo ? { ...sessionInfo } : null),
    getCurrentSha: () => currentSha,
    hasWriteIssue: () => writeWarning,
    getIdleMinutes,
    setIdleMinutes,
    onSessionChange,
    loginWithToken,
    changePin,
    lockSession,
    signOutAndWipe,
    fetchLiveProfileFromApi,
    commitProfile,
    uploadImageAsset,
    uploadDataUrlAsset,
    fetchCommitHistory,
    fetchProfileAtCommit,
    fetchPagesBuildStatus,
    getPendingSync,
  };
})();
