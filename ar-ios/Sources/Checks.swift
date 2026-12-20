import ARKit
import CoreLocation
import Combine

/// One line in the results list.
struct CheckResult: Identifiable {
    let id = UUID()
    let name: String
    let coordinate: CLLocationCoordinate2D?
    let good: Bool
    let detail: String
    let time = Date()

    var line: String {
        let when = time.formatted(date: .abbreviated, time: .shortened)
        var place = ""
        if let c = coordinate { place = String(format: " (%.5f, %.5f)", c.latitude, c.longitude) }
        return "\(when), \(name)\(place): \(detail)"
    }
}

/// Runs Apple's coverage check (ARGeoTrackingConfiguration.checkAvailability) and keeps the results.
final class Checks: ObservableObject {
    @Published var results: [CheckResult] = []
    @Published var busy = false

    /// Whether this iPhone can geotrack at all (A12 chip or newer, with GPS).
    var deviceSupported: Bool { ARGeoTrackingConfiguration.isSupported }

    /// Checks where the phone is now.
    func checkHere(gps: CLLocation?) {
        busy = true
        ARGeoTrackingConfiguration.checkAvailability { ok, error in
            DispatchQueue.main.async {
                self.busy = false
                self.add(CheckResult(name: "Here", coordinate: gps?.coordinate, good: ok,
                                     detail: Checks.describe(ok, error)))
            }
        }
    }

    /// Checks any spot, for example one tapped on the map.
    func check(_ name: String, at coordinate: CLLocationCoordinate2D) {
        busy = true
        ARGeoTrackingConfiguration.checkAvailability(at: coordinate) { ok, error in
            DispatchQueue.main.async {
                self.busy = false
                self.add(CheckResult(name: name, coordinate: coordinate, good: ok,
                                     detail: Checks.describe(ok, error)))
            }
        }
    }

    func add(_ r: CheckResult) { results.insert(r, at: 0) }

    static func describe(_ ok: Bool, _ error: Error?) -> String {
        if ok { return "Covered: street matching should work here" }
        if let e = error { return "Not covered (\(e.localizedDescription))" }
        return "Not covered: Apple has no street photos for this spot"
    }

    var shareText: String {
        var s = "Pipes Geo Check results\n\(AppVersion.text)\n"
        s += "This iPhone: \(deviceSupported ? "can geotrack" : "can't geotrack (needs A12 chip or newer)")\n\n"
        if results.isEmpty { s += "No checks yet." }
        for r in results.reversed() { s += "- \(r.line)\n" }
        return s
    }
}
