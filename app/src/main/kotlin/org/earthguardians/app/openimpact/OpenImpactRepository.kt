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
            bridge?.listPost("/public/group/listwithfilter", """{"ProfileIdsList":[1474],"PageIndex":1,"PageSize":200,"IncludeMasterItems":true,"IncludeAssociations":true,"IncludeAddresses":true,"IncludePublic":true,"ExcludedGroupTypeIdsList":[7,8,11],"MasterItemEntryIdsList":[],"MasterItemFilterOperator":"or"}""")?.let(::parseGroups)
        }.getOrNull()
        if (!live.isNullOrEmpty()) return live
        return loadSnapshot()?.let { runCatching { oiJson.decodeFromString<OiSnapshot>(it).groups }.getOrNull() }.orEmpty()
    }

    /** Join, create and edit are not done here: open the OI web page in the in-app WebView. */
    fun joinUrl(groupId: Long) = "${OpenImpactBridge.ORIGIN}/profile/group/$groupId"
}
