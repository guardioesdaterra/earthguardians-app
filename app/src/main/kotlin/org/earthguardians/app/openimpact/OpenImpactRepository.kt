package org.earthguardians.app.openimpact

import kotlinx.serialization.encodeToString

/**
 * Source order: live (user signed in to OI inside the app) -> bundled/hosted snapshot -> empty.
 * The snapshot is a JSON file refreshed outside the app (see docs), so the app works without OI login.
 */
class OpenImpactRepository(
    private val bridge: OpenImpactBridge?,
    private val loadSnapshot: suspend () -> String?,
) {
    suspend fun groups(): List<OiGroup> {
        val live = runCatching {
            bridge?.listPost("/group/listwithfilter", """{"PageNumber":1,"PageSize":50}""")?.let(::parseGroups)
        }.getOrNull()
        if (!live.isNullOrEmpty()) return live
        return loadSnapshot()?.let { runCatching { oiJson.decodeFromString<OiSnapshot>(it).groups }.getOrNull() }.orEmpty()
    }

    /** Join, create and edit are not done here: open the OI web page in the in-app WebView. */
    fun joinUrl(groupId: Long) = "${OpenImpactBridge.ORIGIN}/profile/group/$groupId"
}
