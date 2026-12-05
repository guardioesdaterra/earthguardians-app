/**
 * app/src/main/kotlin/org/earthguardians/app/EGApp.kt
 * @notes Seed the seen-set so a cold sync doesn't spam everything at once. [near: graph.scope.launch { graph.notifications.seedFro]
 */
package org.earthguardians.app

import android.app.Application
import android.content.Context
import androidx.work.Configuration
import kotlinx.coroutines.launch
import org.earthguardians.app.graph.AppGraph
import org.earthguardians.app.notifications.SyncWorker

/**
 * Earth Guardians — official app.
 * Composition root; every screen reads the shared [AppGraph].
 */
class EGApp : Application(), Configuration.Provider {

    lateinit var graph: AppGraph
        private set

    override fun onCreate() {
        super.onCreate()
        graph = AppGraph(this)
        graph.notifications.ensureChannels()
        SyncWorker.schedule(this)
        graph.scope.launch { graph.notifications.seedFromHistory() }
    }

    override val workManagerConfiguration: Configuration
        get() = Configuration.Builder().build()

    companion object {
        fun from(context: Context): EGApp = context.applicationContext as EGApp
    }
}
