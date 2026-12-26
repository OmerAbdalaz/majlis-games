package com.omer.seejagames

import android.app.Application
import android.content.pm.ApplicationInfo
import com.wortise.ads.AdSettings
import com.wortise.ads.WortiseSdk

class MajlisApplication : Application() {
    override fun onCreate() {
        super.onCreate()
        AdSettings.testEnabled =
            (applicationInfo.flags and ApplicationInfo.FLAG_DEBUGGABLE) != 0
        WortiseSdk.initialize(this, "4cc4d6b9-6df1-4ee3-b7e6-67c0a5664a19")
    }
}
