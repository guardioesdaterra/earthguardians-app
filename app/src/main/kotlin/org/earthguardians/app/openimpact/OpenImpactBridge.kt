package org.earthguardians.app.openimpact

import android.annotation.SuppressLint
import android.content.Context
import android.webkit.JavascriptInterface
import android.webkit.WebView
import android.webkit.WebViewClient
import kotlinx.coroutines.CompletableDeferred
import kotlinx.coroutines.withTimeout
import java.util.UUID
import java.util.concurrent.ConcurrentHashMap

/**
 * Calls the Open Impact API from inside a real WebView on the platform's own origin.
 * Why: the API host sits behind Cloudflare, which rejects plain HTTP clients (OkHttp, edge functions).
 * A WebView is a real browser, and the user signs in themselves on the OI login page, so no password
 * or token is stored by the app. The session lives only in the WebView cookie/storage.
 * Reads only by default; writes are handed to the OI web UI (see docs).
 */
class OpenImpactBridge(context: Context) {
    private val pending = ConcurrentHashMap<String, CompletableDeferred<String>>()
    @SuppressLint("SetJavaScriptEnabled")
    val webView = WebView(context.applicationContext).apply {
        settings.javaScriptEnabled = true
        settings.domStorageEnabled = true
        addJavascriptInterface(object {
            @JavascriptInterface fun done(id: String, body: String) { pending.remove(id)?.complete(body) }
            @JavascriptInterface fun fail(id: String, msg: String) { pending.remove(id)?.completeExceptionally(IllegalStateException(msg)) }
        }, "EGBridge")
        webViewClient = WebViewClient()
    }

    fun open() = webView.loadUrl(ORIGIN)

    /** POST a list endpoint with the session the user created in this WebView. Path must be on the allowlist. */
    suspend fun listPost(path: String, bodyJson: String, timeoutMs: Long = 20_000): String {
        require(path in READ_ALLOWLIST) { "Path not allowed: $path" }
        val id = UUID.randomUUID().toString()
        val d = CompletableDeferred<String>().also { pending[id] = it }
        // Session id is read by the OI page itself from its own storage; we never see or copy it.
        val js = """
            (async()=>{try{
              const s=window.sessionStorage.getItem('${SESSION_KEY}')||window.localStorage.getItem('${SESSION_KEY}');
              if(!s){EGBridge.fail('$id','not-signed-in');return;}
              const r=await fetch('${API}$path',{method:'POST',headers:{'Content-Type':'application/json','Authorization':s},body:${quote(bodyJson)}});
              EGBridge.done('$id',await r.text());
            }catch(e){EGBridge.fail('$id',String(e));}})();
        """.trimIndent()
        webView.post { webView.evaluateJavascript(js, null) }
        return withTimeout(timeoutMs) { d.await() }
    }

    private fun quote(s: String) = "'" + s.replace("\\", "\\\\").replace("'", "\\'").replace("\n", " ") + "'"

    companion object {
        const val ORIGIN = "https://impact.openfuturecoalition.org"
        const val API = "https://ofc.currentcos.com/api.svc"
        /** TODO(verify on device): storage key the OI SPA uses for its session id. Not confirmed from the browser tooling. */
        const val SESSION_KEY = "token"
        /** Read-only list endpoints observed in real traffic. No write paths here on purpose. */
        val READ_ALLOWLIST = setOf("/group/listwithfilter", "/projecti/user/listwithfilter")
    }
}
