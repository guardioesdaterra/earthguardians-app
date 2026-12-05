import XCTest
@testable import EGCore

final class OpenImpactParseTests: XCTestCase {
    func testParsesEnvelope() {
        let raw = #"{"Data":null,"TotalCount":1,"Items":[{"GroupID":7,"Groupname":"A","BriefDescription":"t","IsPublic":true,"Extra":1}]}"#
        XCTAssertEqual(OpenImpact.parseGroups(Data(raw.utf8)), [OiGroup(id: 7, name: "A", tagline: "t", isPublic: true)])
    }
    func testBadInputIsEmpty() {
        XCTAssertEqual(OpenImpact.parseGroups(Data("<html>".utf8)), [])
        XCTAssertEqual(OpenImpact.parseGroups(Data(#"{"Items":[{"x":1}]}"#.utf8)), [])
    }
    func testAllowlistHasNoWritePaths() {
        XCTAssertFalse(OpenImpact.readAllowlist.contains { $0.contains("add") || $0.contains("delete") || $0.contains("save") })
    }
}
