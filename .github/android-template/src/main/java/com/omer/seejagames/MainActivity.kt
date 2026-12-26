package com.omer.seejagames

import android.os.Bundle
import android.webkit.WebView
import com.getcapacitor.BridgeActivity

class MainActivity : BridgeActivity() {
    private var wortiseBridge: WortiseAdBridge? = null

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val webView: WebView = bridge.webView
        wortiseBridge = WortiseAdBridge(this, webView).also {
            webView.addJavascriptInterface(it, "WortiseAds")
            it.initialize()
        }
    }

    override fun onDestroy() {
        wortiseBridge?.destroy()
        bridge.webView.removeJavascriptInterface("WortiseAds")
        super.onDestroy()
    }
}
