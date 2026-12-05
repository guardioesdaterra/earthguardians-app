import Foundation
import WebKit
import EGCore

/// Calls Open Impact from a real WKWebView on its own origin (Cloudflare blocks plain URLSession).
/// The user signs in on the OI page; the app never stores or reads the session, only the page's JS uses it.
/// Read-only allowlist. Writes go to the OI web UI (open `OpenImpact.joinURL`). iOS 16+.
@MainActor
final class OpenImpactBridge: NSObject, WKNavigationDelegate {
    enum OiError: Error { case notAllowed, notSignedIn, http(String), notLoaded }

    let webView: WKWebView = WKWebView(frame: .zero, configuration: WKWebViewConfiguration())
    private var loaded = false
    private var waiters: [CheckedContinuation<Void, Never>] = []

    override init() {
        super.init()
        webView.navigationDelegate = self
    }

    func open() { webView.load(URLRequest(url: URL(string: OpenImpact.origin)!)) }

    nonisolated func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        Task { @MainActor in
            self.loaded = true
            self.waiters.forEach { $0.resume() }
            self.waiters.removeAll()
        }
    }

    private func waitLoaded() async throws {
        if loaded { return }
        await withCheckedContinuation { waiters.append($0) }
    }

    func listPost(path: String, bodyJson: String) async throws -> Data {
        guard OpenImpact.readAllowlist.contains(path) else { throw OiError.notAllowed }
        try await waitLoaded()
        // Arguments are passed as typed values (no string interpolation of user data into JS).
        let js = """
        const guid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i; let s=null;
        for (const st of [sessionStorage, localStorage]) { for (let i=0;i<st.length&&!s;i++){const v=st.getItem(st.key(i)); if(v&&guid.test(v)) s=v;} }
        if(!s) return {err:'not-signed-in'};
        const r = await fetch(api + path, {method:'POST', headers:{'Content-Type':'application/json','Authorization':s}, body: body});
        const t = await r.text();
        if(!r.ok || t.trimStart().startsWith('<')) return {err:'http-'+r.status};
        return {ok:t};
        """
        let result = try await webView.callAsyncJavaScript(
            js, arguments: ["api": OpenImpact.api, "path": path, "body": bodyJson],
            in: nil, contentWorld: .page)
        guard let dict = result as? [String: Any] else { throw OiError.http("bad-result") }
        if let e = dict["err"] as? String { throw e == "not-signed-in" ? OiError.notSignedIn : OiError.http(e) }
        guard let ok = dict["ok"] as? String else { throw OiError.http("empty") }
        return Data(ok.utf8)
    }

    func groups() async -> [OiGroup] {
        guard let d = try? await listPost(path: "/public/group/listwithfilter", bodyJson: #"{"ProfileIdsList":[1474],"PageIndex":1,"PageSize":200,"IncludeMasterItems":true,"IncludeAssociations":true,"IncludeAddresses":true,"IncludePublic":true,"ExcludedGroupTypeIdsList":[7,8,11],"MasterItemEntryIdsList":[],"MasterItemFilterOperator":"or"}"#) else { return [] }
        return OpenImpact.parseGroups(d)
    }
}
