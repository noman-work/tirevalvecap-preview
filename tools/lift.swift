import Vision; import CoreImage; import AppKit; import Foundation
// usage: lift out.dir file...
let a = CommandLine.arguments; let out = a[1]; let ctx = CIContext()
for f in a[2...] {
  autoreleasepool {
    let name = URL(fileURLWithPath:f).deletingPathExtension().lastPathComponent
    guard let ci = CIImage(contentsOf: URL(fileURLWithPath:f)) else { print("BAD \(name)"); return }
    let h = VNImageRequestHandler(ciImage: ci); let r = VNGenerateForegroundInstanceMaskRequest()
    do { try h.perform([r])
      guard let o = r.results?.first else { print("NONE \(name)"); return }
      let pb = try o.generateMaskedImage(ofInstances:o.allInstances, from:h, croppedToInstancesExtent:false)
      let img = CIImage(cvPixelBuffer: pb)
      try ctx.writePNGRepresentation(of: img, to: URL(fileURLWithPath: out+"/"+name+".png"), format:.RGBA8, colorSpace: CGColorSpace(name:CGColorSpace.sRGB)!)
    } catch { print("ERR \(name) \(error)") }
  }
}
