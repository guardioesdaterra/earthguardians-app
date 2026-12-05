import Foundation

/// Pure Foundation logic for the Open Impact integration (testable with `swift test`).
public struct OiGroup: Codable, Equatable {
    public let id: Int64
    public let name: String
    public let tagline: String
    public let isPublic: Bool
    public init(id: Int64, name: String, tagline: String = "", isPublic: Bool = false) {
        self.id = id; self.name = name; self.tagline = tagline; self.isPublic = isPublic
    }
}

public struct OiSnapshot: Codable, Equatable {
    public let generatedAt: String
    public let orgMemberId: Int64?
    public let groups: [OiGroup]
}

public enum OpenImpact {
    public static let origin = "https://impact.openfuturecoalition.org"
    public static let api = "https://ofc.currentcos.com/api.svc"
    /// Read-only list endpoints seen in real traffic. No write paths on purpose.
    public static let readAllowlist: Set<String> = ["/group/listwithfilter", "/projecti/user/listwithfilter", "/public/group/listwithfilter", "/public/projecti/listwithfilter"]

    public static func joinURL(groupId: Int64) -> URL? { URL(string: "\(origin)/profile/group/\(groupId)") }

    /// Parses {"Items":[{GroupID|Id, Groupname|Name, BriefDescription, IsPublic}], "TotalCount":n}. Never throws; bad rows are skipped.
    public static func parseGroups(_ data: Data) -> [OiGroup] {
        guard let root = try? JSONSerialization.jsonObject(with: data) as? [String: Any],
              let items = root["Items"] as? [[String: Any]] else { return [] }
        func str(_ o: [String: Any], _ k: String) -> String {
            if let s = o[k] as? String { return s }
            if let n = o[k] as? NSNumber { return n.stringValue }
            return ""
        }
        return items.compactMap { o in
            let idStr = str(o, "GroupID").isEmpty ? str(o, "Id") : str(o, "GroupID")
            guard let id = Int64(idStr) else { return nil }
            let name = str(o, "Groupname").isEmpty ? str(o, "Name") : str(o, "Groupname")
            return OiGroup(id: id, name: name, tagline: str(o, "BriefDescription"),
                           isPublic: (o["IsPublic"] as? Bool) ?? (str(o, "IsPublic").lowercased() == "true"))
        }
    }
}
