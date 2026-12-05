package org.earthguardians.app.openimpact

import kotlinx.serialization.Serializable
import kotlinx.serialization.json.Json

/** Minimal, UI-facing shapes. Only fields observed in real responses (see docs/openimpact-integration.md). */
@Serializable
data class OiGroup(val id: Long, val name: String, val tagline: String = "", val isPublic: Boolean = false)

@Serializable
data class OiProject(val id: Long, val title: String, val tagline: String = "", val groupId: Long? = null)

@Serializable
data class OiSnapshot(
    val generatedAt: String,
    val orgMemberId: Long = 1474,
    val groups: List<OiGroup> = emptyList(),
    val projects: List<OiProject> = emptyList(),
)

internal val oiJson = Json { ignoreUnknownKeys = true; isLenient = true }

/** Parses the list envelope the platform returns: {"Items":[...],"TotalCount":n}. */
internal fun parseGroups(raw: String): List<OiGroup> =
    oiJson.parseToJsonElement(raw).let { root ->
        (root as? kotlinx.serialization.json.JsonObject)?.get("Items")
            ?.let { it as? kotlinx.serialization.json.JsonArray }.orEmpty().mapNotNull { e ->
                val o = e as? kotlinx.serialization.json.JsonObject ?: return@mapNotNull null
                fun s(k: String) = (o[k] as? kotlinx.serialization.json.JsonPrimitive)?.content.orEmpty()
                val id = s("GroupID").ifEmpty { s("Id") }.toLongOrNull() ?: return@mapNotNull null
                OiGroup(id, s("Groupname").ifEmpty { s("Name") }, s("BriefDescription"), s("IsPublic").equals("true", true))
            }
    }
