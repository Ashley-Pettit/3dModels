import SwiftUI
import MapKit
import CoreLocation

struct ContentView: View {
    @StateObject private var location = LocationModel()
    @StateObject private var checks = Checks()
    @State private var showLive = false
    @State private var camera: MapCameraPosition = .userLocation(fallback: .region(MKCoordinateRegion(
        center: CLLocationCoordinate2D(latitude: -27.5353, longitude: 153.0242),
        span: MKCoordinateSpan(latitudeDelta: 0.03, longitudeDelta: 0.03))))

    /// Quick spots to check without walking there.
    private let spots: [Spot] = [
        Spot(name: "Moorooka", coordinate: CLLocationCoordinate2D(latitude: -27.5353, longitude: 153.0242)),
        Spot(name: "Logan Central", coordinate: CLLocationCoordinate2D(latitude: -27.6396, longitude: 153.1090)),
    ]

    var body: some View {
        NavigationStack {
            Form {
                Section {
                    Text("Checks whether Apple can match the street through your camera. If it can, See the pipes can line up far better than GPS alone.")
                        .font(.subheadline)
                }

                Section("1. This iPhone") {
                    Label(checks.deviceSupported ? "Can geotrack" : "Can't geotrack (needs A12 chip or newer)",
                          systemImage: checks.deviceSupported ? "checkmark.circle.fill" : "xmark.circle.fill")
                        .foregroundStyle(checks.deviceSupported ? Color.green : Color.red)
                }

                Section {
                    HStack {
                        Text("GPS accuracy")
                        Spacer()
                        Text(location.accuracyText).monospacedDigit().foregroundStyle(.secondary)
                    }
                    if location.allowed && !location.precise {
                        Text("Precise Location is off. Turn it on in Settings > Privacy > Location Services > Geo Check.")
                            .font(.footnote).foregroundStyle(.red)
                    }
                    Button {
                        checks.checkHere(gps: location.location)
                    } label: {
                        Label("Check here", systemImage: "location.magnifyingglass")
                    }
                    .disabled(checks.busy)
                } header: {
                    Text("2. Where you are")
                }

                Section {
                    Button {
                        showLive = true
                    } label: {
                        Label("Start live test", systemImage: "camera.viewfinder")
                    }
                    .disabled(!checks.deviceSupported)
                } header: {
                    Text("3. Live test")
                } footer: {
                    Text("Stand on a footpath and point the camera at buildings across the road. Once it says Matched, it shows how far GPS was out. Drop a marker, walk away and look back to see if it stays put.")
                }

                Section {
                    MapReader { proxy in
                        Map(position: $camera) {
                            UserAnnotation()
                            ForEach(checks.results.filter { $0.coordinate != nil }) { r in
                                Marker(r.name, systemImage: r.good ? "checkmark" : "xmark",
                                       coordinate: r.coordinate!)
                                    .tint(r.good ? Color.green : Color.red)
                            }
                        }
                        .mapControls { MapUserLocationButton() }
                        .onTapGesture { point in
                            if let c = proxy.convert(point, from: .local) {
                                checks.check("Map spot", at: c)
                            }
                        }
                    }
                    .frame(height: 260)
                    .listRowInsets(EdgeInsets())

                    ForEach(spots) { spot in
                        Button("Check \(spot.name)") { checks.check(spot.name, at: spot.coordinate) }
                            .disabled(checks.busy)
                    }
                } header: {
                    Text("4. Other spots")
                } footer: {
                    Text("Tap anywhere on the map to check that spot.")
                }

                Section("Results") {
                    if checks.results.isEmpty {
                        Text("No checks yet.").foregroundStyle(.secondary)
                    }
                    ForEach(checks.results) { r in
                        HStack(alignment: .top) {
                            Image(systemName: r.good ? "checkmark.circle.fill" : "xmark.circle.fill")
                                .foregroundStyle(r.good ? Color.green : Color.red)
                            VStack(alignment: .leading, spacing: 2) {
                                Text(r.name).font(.headline)
                                Text(r.detail).font(.subheadline)
                                Text(r.time.formatted(date: .omitted, time: .shortened))
                                    .font(.caption).foregroundStyle(.secondary)
                            }
                        }
                    }
                    ShareLink(item: checks.shareText) {
                        Label("Share results", systemImage: "square.and.arrow.up")
                    }
                }

                Section {
                    Text(AppVersion.text)
                        .font(.caption2)
                        .foregroundStyle(.secondary)
                        .frame(maxWidth: .infinity, alignment: .center)
                }
            }
            .navigationTitle("Pipes Geo Check")
        }
        .onAppear { location.start() }
        .fullScreenCover(isPresented: $showLive) {
            LiveTestView(location: location) { result in
                checks.add(result)
                showLive = false
            }
        }
    }
}

struct Spot: Identifiable {
    let name: String
    let coordinate: CLLocationCoordinate2D
    var id: String { name }
}
