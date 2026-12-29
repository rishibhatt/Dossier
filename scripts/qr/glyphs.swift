// Writes src/features/qr/glyphs.json: letter outlines from fonts already in public/fonts/resume (both OFL), so a
// downloaded QR design has no live text and looks the same in a print shop. Run: swift scripts/qr/glyphs.swift
import CoreText
import Foundation

let chars = Array("ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789 .,:;!?'\"’‘“”&@#$€£₹%+-–—=/_()*•·ÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏÑÒÓÔÕÖØÙÚÛÜÝàáâãäåæçèéêëìíîïñòóôõöøùúûüýÿßŒœŠšŽžĀāĒēĪīŌōŪūĄąĆćĘęŁłŃńŚśŹźŻżĞğİıŞşČčĎďĚěŇňŘřŤťŮůŐőŰű")
func outline(_ file: String) -> [String: Any] {
  let desc = (CTFontManagerCreateFontDescriptorsFromURL(URL(fileURLWithPath: "public/fonts/resume/\(file)") as CFURL) as! [CTFontDescriptor])[0]
  let font = CTFontCreateWithFontDescriptor(desc, 1000, nil)
  func width(_ s: String) -> Double {
    CTLineGetTypographicBounds(CTLineCreateWithAttributedString(NSAttributedString(string: s, attributes: [kCTFontAttributeName as NSAttributedString.Key: font])), nil, nil, nil)
  }
  var glyphs: [String: Any] = [:], kern: [String: Int] = [:]
  for c in chars {
    var u = Array(String(c).utf16), g = [CGGlyph](repeating: 0, count: 1)
    guard u.count == 1, CTFontGetGlyphsForCharacters(font, &u, &g, 1) else { continue }
    var d = ""
    let n = { (p: CGPoint) in "\(Int(p.x.rounded())) \(Int((-p.y).rounded()))" }
    CTFontCreatePathForGlyph(font, g[0], nil)?.applyWithBlock { e in
      let p = e.pointee.points
      switch e.pointee.type {
      case .moveToPoint: d += "M" + n(p[0])
      case .addLineToPoint: d += "L" + n(p[0])
      case .addQuadCurveToPoint: d += "Q" + n(p[0]) + " " + n(p[1])
      case .addCurveToPoint: d += "C" + n(p[0]) + " " + n(p[1]) + " " + n(p[2])
      default: d += "Z"
      }
    }
    glyphs[String(c)] = [Int(width(String(c)).rounded()), d]
  }
  let letters = chars.prefix(52)
  for a in letters { for b in letters {
    let k = Int((width("\(a)\(b)") - width(String(a)) - width(String(b))).rounded())
    if abs(k) >= 12 { kern["\(a)\(b)"] = k }
  } }
  return ["g": glyphs, "k": kern]
}
let out: [String: Any] = ["grot": outline("BricolageGrotesque-700.ttf"), "soft": outline("CrimsonText-700.ttf")]
try JSONSerialization.data(withJSONObject: out, options: [.sortedKeys, .withoutEscapingSlashes]).write(to: URL(fileURLWithPath: "src/features/qr/glyphs.json"))
