import SwiftUI

@main
struct PipesGeoCheckApp: App {
    var body: some Scene {
        WindowGroup {
            ContentView()
                .preferredColorScheme(.light)
        }
    }
}

/// The version shown at the bottom of the app: the short commit id the build came from, and the build number.
enum AppVersion {
    static var text: String {
        let info = Bundle.main.infoDictionary ?? [:]
        let commit = info["GitCommit"] as? String ?? "local"
        let version = info["CFBundleShortVersionString"] as? String ?? "1.0"
        let build = info["CFBundleVersion"] as? String ?? "1"
        return "Version \(commit) · \(version) (\(build))"
    }
}
