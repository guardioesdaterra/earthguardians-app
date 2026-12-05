package org.earthguardians.app.openimpact

import android.annotation.SuppressLint
import android.content.Context
import android.os.Handler
import android.os.Looper
import android.webkit.JavascriptInterface
import android.webkit.WebView
import android.webkit.WebViewClient
import kotlinx.coroutines.CompletableDeferred
import kotlinx.coroutines.withTimeout
import java.util.UUID
import java.util.concurrent.ConcurrentHashMap

/**
 * Calls the Open Impact API from inside a real WebView on the platform's own origin.
 * The API host is behind Cloudflare, which rejects plain HTTP clients, so OkHttp/edge functions cannot work.
 * The user signs in themselves on the OI page; the app stores no password or token and never reads the
 * session into Kotlin. Only the page's own JS uses it. Read-only allowlist. Writes go to the OI web UI.
 * Must be created on the main thread (WebView requirement).
 *
 * Review changes vs v1: waits for page load before calling; treats non-2xx and Cloudflare HTML as errors;
 * finds the session by pattern (GUID) instead of a guessed storage key; main-thread creation made explicit;
 * body is passed as a JSON string literal (no manual quoting); destroy() added.
 */
class OpenImpactBridge(context: Context) {
    private val main = Handler(Looper.getMainLooper())
    private val pending = ConcurrentHashMap<String, CompletableDeferred<String>>()
    private val loaded = CompletableDeferred<Unit>()

    @SuppressLint("SetJavaScriptEnabled")
    private val webView = WebView(context.applicationContext).apply {
        settings.javaScriptEnabled = true
        settings.domStorageEnabled = true
        addJavascriptInterface(Callback(), "EGBridge")
        webViewClient = object : WebViewClient() {
            override fun onPageFinished(view: WebView?, url: String?) { if (!loaded.isCompleted) loaded.complete(Unit) }
        }
    }

    private inner class Callback {
        @JavascriptInterface fun done(id: String, body: String) { pending.remove(id)?.complete(body) }
        @JavascriptInterface fun fail(id: String, msg: String) { pending.remove(id)?.completeExceptionally(OiException(msg)) }
    }

    class OiException(message: String) : Exception(message)

    /** The WebView, for showing the OI login page to the user (attach it to a Compose AndroidView). */
    fun view(): WebView = webView
    fun open() = webView.loadUrl(ORIGIN)
    fun destroy() { main.post { webView.destroy() } }

    suspend fun listPost(path: String, bodyJson: String, timeoutMs: Long = 25_000): String {
        require(path in READ_ALLOWLIST) { "Path not allowed: $path" }
        withTimeout(timeoutMs) { loaded.await() }
        val id = UUID.randomUUID().toString()
        val d = CompletableDeferred<String>().also { pending[id] = it }
        val js = """
            (async()=>{try{
              const guid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}${'$'}/i;
              let s=null;
              for(const st of [sessionStorage,localStorage]){for(let i=0;i<st.length&&!s;i++){const v=st.getItem(st.key(i));if(v&&guid.test(v))s=v;}}
              if(!s){EGBridge.fail('$id','not-signed-in');return;}
              const r=await fetch('$API$path',{method:'POST',headers:{'Content-Type':'application/json','Authorization':s},body:${jsString(bodyJson)}});
              const t=await r.text();
              if(!r.ok||t.trimStart().startsWith('<')){EGBridge.fail('$id','http-'+r.status);return;}
              EGBridge.done('$id',t);
            }catch(e){EGBridge.fail('$id',String(e));}})();
        """.trimIndent()
        main.post { webView.evaluateJavascript(js, null) }
        return withTimeout(timeoutMs) { d.await() }
    }

   
    private fun jsString(s: String): String = "'" + s.replace("\\", "\\\\").replace("'", "\\'").replace("\n", " ").replace("\r", " ") + "'"

    companion object {
        const val ORIGIN = "https://impact.openfuturecoalition.org"
        const val API = "https://ofc.currentcos.com/api.svc"
        /** Read-only list endpoints seen in real traffic. No write paths on purpose. */
        val READ_ALLOWLIST = setOf("/group/listwithfilter", "/projecti/user/listwithfilter", "/public/group/listwithfilter", "/public/projecti/listwithfilter")
    }
}
