import SwiftUI
import ARKit
import RealityKit
import CoreLocation
import Combine

/// A live ARKit geotracking session: shows whether it can match the street, how sure it is, and how far plain GPS was out.
final class GeoSession: NSObject, ObservableObject, ARSessionDelegate {
    @Published var state: ARGeoTrackingStatus.State = .notAvailable
    @Published var reason: ARGeoTrackingStatus.StateReason = .none
    @Published var accuracy: ARGeoTrackingStatus.Accuracy = .undetermined
    @Published var matched: CLLocationCoordinate2D?
    @Published var matchedAltitude: CLLocationDistance?
    @Published var localisedAfter: TimeInterval?
    @Published var bestAccuracy: ARGeoTrackingStatus.Accuracy = .undetermined
    @Published var markers = 0
    @Published var problem: String?

    let arView = ARView(frame: .zero, cameraMode: .ar, automaticallyConfigureSession: false)
    private var startedAt = Date()
    private var lastQuery = Date.distantPast

    func start() {
        guard ARGeoTrackingConfiguration.isSupported else {
            problem = "This iPhone can't geotrack. It needs an A12 chip or newer."
            return
        }
        arView.session.delegate = self
        let config = ARGeoTrackingConfiguration()
        config.planeDetection = [.horizontal]
        startedAt = Date()
        localisedAfter = nil
        arView.session.run(config, options: [.resetTracking, .removeExistingAnchors])
    }

    func stop() { arView.session.pause() }

    // MARK: ARSessionDelegate

    func session(_ session: ARSession, didChange geoTrackingStatus: ARGeoTrackingStatus) {
        DispatchQueue.main.async {
            self.state = geoTrackingStatus.state
            self.reason = geoTrackingStatus.stateReason
            self.accuracy = geoTrackingStatus.accuracy
            if geoTrackingStatus.accuracy.rawValue > self.bestAccuracy.rawValue {
                self.bestAccuracy = geoTrackingStatus.accuracy
            }
            if geoTrackingStatus.state == .localized && self.localisedAfter == nil {
                self.localisedAfter = Date().timeIntervalSince(self.startedAt)
            }
        }
    }

    func session(_ session: ARSession, didUpdate frame: ARFrame) {
        // Once a second, ask where the camera is on the globe. This is the street-matched position, not plain GPS.
        guard state == .localized, Date().timeIntervalSince(lastQuery) > 1 else { return }
        lastQuery = Date()
        let p = frame.camera.transform.columns.3
        session.getGeoLocation(forPoint: SIMD3<Float>(p.x, p.y, p.z)) { coordinate, altitude, error in
            guard error == nil else { return }
            DispatchQueue.main.async {
                self.matched = coordinate
                self.matchedAltitude = altitude
            }
        }
    }

    func session(_ session: ARSession, didFailWithError error: Error) {
        DispatchQueue.main.async { self.problem = error.localizedDescription }
    }

    // MARK: Drift test

    /// Puts a yellow pole on the ground where you stand, pinned to its latitude and longitude.
    /// Walk away and look back: if the pole stays on that spot, the match is holding.
    func dropMarker() {
        guard state == .localized, let c = matched, let alt = matchedAltitude else {
            problem = "Wait until it says Matched, then try again."
            return
        }
        let anchor = ARGeoAnchor(coordinate: c, altitude: alt - 1.4)  // about where your feet are
        arView.session.add(anchor: anchor)
        let holder = AnchorEntity(anchor: anchor)
        let pole = ModelEntity(mesh: .generateBox(width: 0.06, height: 2.0, depth: 0.06),
                               materials: [SimpleMaterial(color: .systemYellow, isMetallic: false)])
        pole.position = [0, 1.0, 0]
        let top = ModelEntity(mesh: .generateSphere(radius: 0.15),
                              materials: [SimpleMaterial(color: .systemRed, isMetallic: false)])
        top.position = [0, 2.1, 0]
        holder.addChild(pole)
        holder.addChild(top)
        arView.scene.addAnchor(holder)
        markers += 1
        problem = nil
    }

    // MARK: Words

    var stateText: String {
        switch state {
        case .notAvailable: return "Not available"
        case .initializing: return "Starting up"
        case .localizing: return "Matching the street"
        case .localized: return "Matched"
        @unknown default: return "Unknown"
        }
    }

    var reasonText: String? {
        switch reason {
        case .none: return nil
        case .notAvailableAtLocation: return "Apple has no street photos for this spot."
        case .needLocationPermissions: return "Allow precise location in Settings."
        case .worldTrackingUnstable: return "Hold steady and move slowly."
        case .waitingForLocation: return "Waiting for GPS."
        case .waitingForAvailabilityCheck: return "Checking this spot with Apple."
        case .geoDataNotLoaded: return "Downloading Apple's map data (needs mobile data or Wi-Fi)."
        case .devicePointedTooLow: return "Point the camera up at buildings, not the ground."
        case .visualLocalizationFailed: return "Couldn't match the street. Look at buildings across the road."
        @unknown default: return nil
        }
    }

    static func words(_ a: ARGeoTrackingStatus.Accuracy) -> String {
        switch a {
        case .undetermined: return "Not known yet"
        case .low: return "Low"
        case .medium: return "Medium"
        case .high: return "High"
        @unknown default: return "Unknown"
        }
    }

    /// How far plain GPS is from the street-matched position, in metres.
    func gpsGap(_ gps: CLLocation?) -> Double? {
        guard let g = gps, let m = matched else { return nil }
        return g.distance(from: CLLocation(latitude: m.latitude, longitude: m.longitude))
    }

    func summary(gps: CLLocation?) -> CheckResult {
        if let t = localisedAfter {
            var d = String(format: "Matched in %.0f s, best accuracy %@", t, GeoSession.words(bestAccuracy))
            if let gap = gpsGap(gps) { d += String(format: ", GPS was %.1f m out", gap) }
            if let g = gps, g.horizontalAccuracy >= 0 { d += String(format: " (GPS said ±%.0f m)", g.horizontalAccuracy) }
            if markers > 0 { d += ", \(markers) marker\(markers == 1 ? "" : "s") dropped" }
            return CheckResult(name: "Live test", coordinate: matched, good: true, detail: d)
        }
        let why = reasonText ?? problem ?? "it didn't get a match"
        return CheckResult(name: "Live test", coordinate: gps?.coordinate, good: false,
                           detail: "Not matched (\(stateText): \(why))")
    }
}

/// The camera view, with Apple's own coaching overlay that tells you where to point the phone.
struct ARViewContainer: UIViewRepresentable {
    let geo: GeoSession

    func makeUIView(context: Context) -> ARView {
        let view = geo.arView
        let coach = ARCoachingOverlayView()
        coach.session = view.session
        coach.goal = .geoTracking
        coach.activatesAutomatically = true
        coach.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(coach)
        NSLayoutConstraint.activate([
            coach.topAnchor.constraint(equalTo: view.topAnchor),
            coach.bottomAnchor.constraint(equalTo: view.bottomAnchor),
            coach.leadingAnchor.constraint(equalTo: view.leadingAnchor),
            coach.trailingAnchor.constraint(equalTo: view.trailingAnchor),
        ])
        return view
    }

    func updateUIView(_ uiView: ARView, context: Context) {}
}

struct LiveTestView: View {
    @ObservedObject var location: LocationModel
    let onDone: (CheckResult) -> Void

    @StateObject private var geo = GeoSession()

    var body: some View {
        ZStack {
            ARViewContainer(geo: geo)
                .ignoresSafeArea()

            VStack(spacing: 12) {
                status
                Spacer()
                buttons
            }
            .padding()
        }
        .onAppear { geo.start() }
        .onDisappear { geo.stop() }
    }

    private var status: some View {
        VStack(alignment: .leading, spacing: 6) {
            HStack {
                Circle()
                    .fill(geo.state == .localized ? Color.green : Color.orange)
                    .frame(width: 12, height: 12)
                Text(geo.stateText).font(.headline)
            }
            if let r = geo.reasonText { Text(r).font(.subheadline) }
            row("Match accuracy", GeoSession.words(geo.accuracy))
            row("GPS alone", location.accuracyText)
            if let gap = geo.gpsGap(location.location) {
                row("GPS was out by", String(format: "%.1f m", gap))
            }
            if let t = geo.localisedAfter { row("Matched after", String(format: "%.0f s", t)) }
            if geo.markers > 0 {
                Text("Walk 20 m away and look back. If the pole is still on your spot, the match is holding.")
                    .font(.footnote)
            }
            if let p = geo.problem { Text(p).font(.footnote).foregroundStyle(.red) }
        }
        .padding(12)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(.regularMaterial, in: RoundedRectangle(cornerRadius: 14))
    }

    private func row(_ label: String, _ value: String) -> some View {
        HStack {
            Text(label).foregroundStyle(.secondary)
            Spacer()
            Text(value).monospacedDigit()
        }
        .font(.subheadline)
    }

    private var buttons: some View {
        HStack(spacing: 12) {
            Button {
                geo.dropMarker()
            } label: {
                Label("Drop marker", systemImage: "mappin.and.ellipse")
                    .frame(maxWidth: .infinity)
            }
            .buttonStyle(.borderedProminent)
            .disabled(geo.state != .localized)

            Button {
                onDone(geo.summary(gps: location.location))
            } label: {
                Text("Done").frame(maxWidth: .infinity)
            }
            .buttonStyle(.bordered)
            .background(.regularMaterial, in: RoundedRectangle(cornerRadius: 10))
        }
        .controlSize(.large)
    }
}
