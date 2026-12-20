import CoreLocation
import Combine

/// Plain GPS from the phone, so the app can show how good GPS alone is next to Apple's street matching.
final class LocationModel: NSObject, ObservableObject, CLLocationManagerDelegate {
    @Published var location: CLLocation?
    @Published var status: CLAuthorizationStatus = .notDetermined
    @Published var precise = true

    private let manager = CLLocationManager()

    override init() {
        super.init()
        manager.delegate = self
        manager.desiredAccuracy = kCLLocationAccuracyBest
        status = manager.authorizationStatus
    }

    func start() {
        if manager.authorizationStatus == .notDetermined {
            manager.requestWhenInUseAuthorization()
        }
        manager.startUpdatingLocation()
    }

    var allowed: Bool { status == .authorizedWhenInUse || status == .authorizedAlways }

    var accuracyText: String {
        guard allowed else { return "Location not allowed" }
        guard let l = location, l.horizontalAccuracy >= 0 else { return "Waiting for GPS" }
        return String(format: "±%.0f m", l.horizontalAccuracy)
    }

    func locationManagerDidChangeAuthorization(_ m: CLLocationManager) {
        status = m.authorizationStatus
        precise = m.accuracyAuthorization == .fullAccuracy
        if allowed { m.startUpdatingLocation() }
    }

    func locationManager(_ m: CLLocationManager, didUpdateLocations locations: [CLLocation]) {
        if let l = locations.last { location = l }
    }
}
