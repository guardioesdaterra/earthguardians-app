package org.earthguardians.app.openimpact

import org.junit.Assert.assertEquals
import org.junit.Test

class OpenImpactParseTest {
    @Test fun parsesEnvelope() {
        val raw = """{"Data":null,"TotalCount":1,"Items":[{"GroupID":7,"Groupname":"A","BriefDescription":"t","IsPublic":true,"Extra":1}]}"""
        assertEquals(listOf(OiGroup(7, "A", "t", true)), parseGroups(raw))
    }
    @Test fun emptyEnvelope() = assertEquals(emptyList<OiGroup>(), parseGroups("""{"Items":[],"TotalCount":0}"""))
}
