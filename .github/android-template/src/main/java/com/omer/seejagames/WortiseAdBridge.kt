package com.omer.seejagames

import android.app.Activity
import android.os.Handler
import android.os.Looper
import android.view.Gravity
import android.view.View
import android.view.ViewGroup
import android.widget.FrameLayout
import android.webkit.JavascriptInterface
import android.webkit.WebView
import com.wortise.ads.AdSize
import com.wortise.ads.AdError
import com.wortise.ads.WortiseSdk
import com.wortise.ads.banner.BannerAd
import com.wortise.ads.consent.ConsentManager
import com.wortise.ads.interstitial.InterstitialAd
import com.wortise.ads.rewarded.RewardedAd
import com.wortise.ads.rewarded.models.Reward
import org.json.JSONObject

class WortiseAdBridge(
    private val activity: Activity,
    private val webView: WebView,
) {
    private val handler = Handler(Looper.getMainLooper())
    private var rewardedAd: RewardedAd? = null
    private var interstitialAd: InterstitialAd? = null
    private var bannerAd: BannerAd? = null
    private var bannerContainer: FrameLayout? = null
    private var consentReady = false
    private var destroyed = false
    private var activeRequestId: String? = null
    private var activeInterstitialRequestId: String? = null
    @Volatile private var bannerRequested = false

    private val bannerUnitId: String
        get() = activity.getString(R.string.wortise_banner_unit_id)
    private val interstitialUnitId: String
        get() = activity.getString(R.string.wortise_interstitial_unit_id)

    fun initialize() {
        WortiseSdk.wait {
            ConsentManager.requestIfRequired(activity) {
                if (!destroyed && !activity.isFinishing && !activity.isDestroyed) {
                    consentReady = true
                    loadRewardedAd()
                    loadInterstitialAd()
                    if (bannerRequested) loadBannerAd()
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

    @JavascriptInterface
    fun setBannerVisible(visible: Boolean): Boolean {
        if (destroyed || bannerUnitId.isBlank()) return false
        bannerRequested = visible
        activity.runOnUiThread {
            if (!consentReady || destroyed) return@runOnUiThread
            if (visible) loadBannerAd() else bannerContainer?.visibility = View.GONE
        }
        return true
    }

    @JavascriptInterface
    fun showInterstitial(requestId: String): Boolean {
        if (!requestId.matches(Regex("[A-Za-z0-9_-]{1,80}")) || interstitialUnitId.isBlank()) {
            return false
        }
        activity.runOnUiThread {
            val ad = interstitialAd
            if (destroyed || !consentReady || activeInterstitialRequestId != null || ad?.isAvailable != true) {
                dispatchInterstitialResult(requestId, false)
                return@runOnUiThread
            }
            activeInterstitialRequestId = requestId
            ad.showAd(activity)
        }
        return true
    }

    fun destroy() {
        destroyed = true
        handler.removeCallbacksAndMessages(null)
        rewardedAd?.destroy()
        rewardedAd = null
        interstitialAd?.destroy()
        interstitialAd = null
        bannerAd?.destroy()
        bannerAd = null
        (bannerContainer?.parent as? ViewGroup)?.removeView(bannerContainer)
        bannerContainer = null
        activeRequestId = null
        activeInterstitialRequestId = null
    }

    private fun loadBannerAd() {
        if (destroyed || !consentReady || bannerUnitId.isBlank() || bannerAd != null) return

        val banner = BannerAd(activity).also { ad ->
            ad.adSize = AdSize.HEIGHT_50
            ad.adUnitId = bannerUnitId
        }
        val container = FrameLayout(activity).apply {
            visibility = if (bannerRequested) View.VISIBLE else View.GONE
            addView(
                banner,
                FrameLayout.LayoutParams(
                    ViewGroup.LayoutParams.MATCH_PARENT,
                    ViewGroup.LayoutParams.WRAP_CONTENT,
                    Gravity.TOP,
                ),
            )
        }
        bannerAd = banner
        bannerContainer = container
        activity.addContentView(
            container,
            FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.WRAP_CONTENT,
                Gravity.TOP,
            ),
        )
        banner.loadAd()
    }

    private fun loadInterstitialAd() {
        if (destroyed || !consentReady || interstitialUnitId.isBlank()) return

        interstitialAd?.destroy()
        interstitialAd = InterstitialAd(activity.applicationContext, interstitialUnitId).also { ad ->
            ad.listener = object : InterstitialAd.Listener {
                override fun onInterstitialShown(ad: InterstitialAd) {
                    activeInterstitialRequestId?.let { dispatchInterstitialResult(it, true) }
                }

                override fun onInterstitialDismissed(ad: InterstitialAd) {
                    activeInterstitialRequestId?.let { dispatchInterstitialResult(it, false) }
                    activeInterstitialRequestId = null
                    if (!destroyed) ad.loadAd()
                }

                override fun onInterstitialFailedToShow(ad: InterstitialAd, error: AdError) {
                    activeInterstitialRequestId?.let { dispatchInterstitialResult(it, false) }
                    activeInterstitialRequestId = null
                    if (!destroyed) ad.loadAd()
                }

                override fun onInterstitialFailedToLoad(ad: InterstitialAd, error: AdError) {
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

    private fun dispatchInterstitialResult(requestId: String, shown: Boolean) {
        val quotedId = JSONObject.quote(requestId)
        val script = "window.dispatchEvent(new CustomEvent('wortise:interstitial-result'," +
            "{detail:{requestId:$quotedId,shown:$shown}}));"
        webView.post {
            if (!destroyed) webView.evaluateJavascript(script, null)
        }
    }
}
