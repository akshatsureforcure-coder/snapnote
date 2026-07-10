// Shared helper for every static Stitch page — include with:
//   <script src="/js/api.js"></script>
// before your page's own <script> block.
window.SnapnoteAPI = (function () {
  function getToken() {
    return localStorage.getItem("snapnote_token");
  }
  function setToken(token) {
    localStorage.setItem("snapnote_token", token);
  }
  function clearToken() {
    localStorage.removeItem("snapnote_token");
  }

  async function apiFetch(path, options = {}) {
    const token = getToken();
    const headers = { ...(options.headers || {}) };
    if (token) headers["Authorization"] = `Bearer ${token}`;

    const res = await fetch(path, { ...options, headers });
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw new Error(body.error || `Request failed: ${res.status}`);
    }
    if (res.status === 204) return null;
    return res.json();
  }

  return { getToken, setToken, clearToken, apiFetch };
})();
