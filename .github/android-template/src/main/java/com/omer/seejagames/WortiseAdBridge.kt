package com.omer.seejagames

import android.app.Activity
import android.os.Handler
import android.os.Looper
import android.webkit.JavascriptInterface
import android.webkit.WebView
import com.wortise.ads.AdError
import com.wortise.ads.WortiseSdk
import com.wortise.ads.consent.ConsentManager
import com.wortise.ads.rewarded.RewardedAd
import com.wortise.ads.rewarded.models.Reward
import org.json.JSONObject

class WortiseAdBridge(
    private val activity: Activity,
    private val webView: WebView,
) {
    private val handler = Handler(Looper.getMainLooper())
    private var rewardedAd: RewardedAd? = null
    private var consentReady = false
    private var destroyed = false
    private var activeRequestId: String? = null

    fun initialize() {
        WortiseSdk.wait {
            ConsentManager.requestIfRequired(activity) {
                if (!destroyed && !activity.isFinishing && !activity.isDestroyed) {
                    consentReady = true
                    loadRewardedAd()
                }
            }
        }
    }

    @JavascriptInterface
    fun showRewarded(requestId: String) {
        if (!requestId.matches(Regex("[A-Za-z0-9_-]{1,80}"))) return
        activity.runOnUiThread {
            if (destroyed || !consentReady || activeRequestId != null) {
                dispatchResult(requestId, false)
                return@runOnUiThread
            }

            val ad = rewardedAd
            if (ad?.isAvailable != true) {
                dispatchResult(requestId, false)
                return@runOnUiThread
            }

            activeRequestId = requestId
            ad.showAd(activity)
        }
    }

    @JavascriptInterface
    fun requestPrivacyChoices() {
        activity.runOnUiThread {
            if (!destroyed && !activity.isFinishing) {
                ConsentManager.request(activity)
            }
        }
    }

    fun destroy() {
        destroyed = true
        handler.removeCallbacksAndMessages(null)
        rewardedAd?.destroy()
        rewardedAd = null
        activeRequestId = null
    }

    private fun loadRewardedAd() {
        if (destroyed || !consentReady) return

        rewardedAd?.destroy()
        rewardedAd = RewardedAd(activity.applicationContext, "558c38ca-a729-47d6-8ccc-c3a57d6b0116").also { ad ->
            ad.listener = object : RewardedAd.Listener {
                override fun onRewardedCompleted(ad: RewardedAd, reward: Reward) {
                    activeRequestId?.let { dispatchResult(it, reward.success) }
                    activeRequestId = null
                }

                override fun onRewardedDismissed(ad: RewardedAd) {
                    activeRequestId?.let { dispatchResult(it, false) }
                    activeRequestId = null
                    if (!destroyed) ad.loadAd()
                }

                override fun onRewardedFailedToShow(ad: RewardedAd, error: AdError) {
                    activeRequestId?.let { dispatchResult(it, false) }
                    activeRequestId = null
                    if (!destroyed) ad.loadAd()
                }

                override fun onRewardedFailedToLoad(ad: RewardedAd, error: AdError) {
                    val retryAfter = maxOf(ad.cooldownRemainingMs, 30_000L)
                    handler.postDelayed(
                        { if (!destroyed) ad.loadAd() },
                        retryAfter,
                    )
                }
            }
            ad.loadAd()
        }
    }

    private fun dispatchResult(requestId: String, rewarded: Boolean) {
        val quotedId = JSONObject.quote(requestId)
        val script = "window.dispatchEvent(new CustomEvent('wortise:reward-result'," +
            "{detail:{requestId:$quotedId,rewarded:$rewarded}}));"
        webView.post {
            if (!destroyed) webView.evaluateJavascript(script, null)
        }
    }
}
