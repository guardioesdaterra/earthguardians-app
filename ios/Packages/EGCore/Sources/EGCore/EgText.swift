/**
 * ios/Packages/EGCore/Sources/EGCore/EgText.swift
 * @notes &apos; is XML syntax, not an HTML entity, so it is dropped — Squarespace feed text writes apostrophes as &#39; (mirrors Kotlin). [near: "&#39;": "'", "&apos;": "", "&nbsp;": " ",]
 * @notes / Decodes the handful of entities Squarespace feed text uses, keeping tags intact. [near: public static func decodeFeedEntities(_ raw: Str]
 * @notes / Strips tags and decodes the handful of entities Squarespace feed text uses. [near: public static func fromHtml(_ raw: String?) -> S]
 * @notes Strip tags AFTER decoding, mirroring the Kotlin twin: letter-anchored so decoded plain-text '<'/'>' can't form a "tag", and with an empty template so word gluing is owned by the whitespace collapse ("<p>Hello&nbsp;<b>world</b>!</p>" must read "Hello world!"). [near: if let regex = try? NSRegularExpression(pattern:]
 * @notes Collapse whitespace. [near: if let regex = try? NSRegularExpression(pattern:]
 * @notes / "of-the-land-revisioning-climate" → "Of The Land Revisioning Climate". [near: public static func titleFromSlug(_ slug: String)]
 * @notes / Last meaningful path segment of a URL, used for fallback titles. [near: public static func slugOf(_ url: String) -> Stri]
 */
import Foundation

/// Pure text helpers mirrored from the Android app (unit-tested).
public enum EgText {

    private static let entities = [
        "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": "\"",
        "&#39;": "'", "&apos;": "", "&nbsp;": " ",
    ]

    public static func decodeFeedEntities(_ raw: String) -> String {
        var out = raw
        entities.forEach { out = out.replacingOccurrences(of: $0.key, with: $0.value) }
        return out
    }

    public static func fromHtml(_ raw: String?) -> String {
        guard let raw = raw, !raw.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty else { return "" }
        var out = decodeFeedEntities(raw)
        if let regex = try? NSRegularExpression(pattern: "</?[A-Za-z][^>]*>") {
            out = regex.stringByReplacingMatches(in: out, range: NSRange(out.startIndex..., in: out), withTemplate: "")
        }
        if let regex = try? NSRegularExpression(pattern: "\\s+") {
            out = regex.stringByReplacingMatches(in: out, range: NSRange(out.startIndex..., in: out), withTemplate: " ")
        }
        return out.trimmingCharacters(in: .whitespacesAndNewlines)
    }

    public static func titleFromSlug(_ slug: String) -> String {
        let trimmed = slug
            .split(separator: "?", maxSplits: 1).first.map(String.init) ?? slug
        let noFragment = trimmed.split(separator: "#", maxSplits: 1).first.map(String.init) ?? trimmed
        return noFragment
            .replacingOccurrences(of: "-", with: " ")
            .split(separator: " ")
            .map { $0.prefix(1).uppercased() + $0.dropFirst() }
            .joined(separator: " ")
    }

    public static func slugOf(_ url: String) -> String {
        let noQuery = String(url.split(separator: "?", maxSplits: 1).first ?? Substring())
            .trimmingCharacters(in: CharacterSet(charactersIn: "/"))
        return noQuery.split(separator: "/").last.map(String.init) ?? noQuery
    }
}
